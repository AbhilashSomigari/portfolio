// POST /api/rexon: RexoN's only server route. Streams NDJSON events
// ({type:'meta'|'delta'|'done'}) produced by lib/rexon/engine. Every page of
// the site stays static; this is the one dynamic function.
import { createHash } from 'node:crypto'
import { answer, createIndex, type EngineDeps } from '@/lib/rexon/engine'
import { parseRequest } from '@/lib/rexon/guard'
import { AnswerCache, DailyBudget, RateLimiter } from '@/lib/rexon/limits'
import { RATE_LIMITED } from '@/lib/rexon/local'
import { loadTargets } from '@/lib/rexon/providers'
import { uncuratedRepos } from '@/lib/github'
import { caseStudies } from '@/content/case-studies'
import { projects } from '@/content/projects'
import { SITE_URL } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 8 * 1024

// Module scope: built once per server instance, reused across requests.
const config = loadTargets(process.env, SITE_URL)
if (config.problems.length) console.warn(JSON.stringify({ event: 'rexon-config', problems: config.problems }))

const deps: EngineDeps = {
  index: createIndex(
    uncuratedRepos([
      ...projects.map((project) => project.repo),
      ...caseStudies.flatMap((study) => (study.repo ? [study.repo] : [])),
    ]).map((repo) => ({ name: repo.name, description: repo.description, language: repo.language, url: repo.url })),
  ),
  targets: config.targets,
  budget: new DailyBudget(Number(process.env.REXON_DAILY_LLM_LIMIT) || 250),
  cache: new AnswerCache(200, 6 * 3_600_000),
  log: (entry) => console.info(JSON.stringify({ event: 'rexon', ...entry })),
}
const limiter = new RateLimiter(
  Number(process.env.REXON_RATE_PER_MINUTE) || 6,
  Number(process.env.REXON_RATE_PER_DAY) || 40,
)

const json = (status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

/**
 * Browser requests from other sites are refused (a preview deploy matches its
 * own Host). Scripts can forge Origin, so this stops embedding, not abuse;
 * the rate limits and the topic gate handle that.
 */
function allowedOrigin(origin: string | null, host: string | null): boolean {
  if (!origin) return false
  let url: URL
  try {
    url = new URL(origin)
  } catch {
    return false
  }
  if (host && url.host === host) return true
  if (url.origin === new URL(SITE_URL).origin) return true
  return url.hostname === 'localhost' || url.hostname === '127.0.0.1'
}

function clientKey(request: Request): string {
  const ip =
    request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  // Hashed so raw addresses never sit in memory or logs.
  return createHash('sha256').update(ip).digest('hex').slice(0, 16)
}

export async function POST(request: Request) {
  if (process.env.REXON_DISABLED === '1') return json(503, { error: 'RexoN is switched off.' })
  if (!allowedOrigin(request.headers.get('origin'), request.headers.get('host'))) {
    return json(403, { error: 'Forbidden' })
  }
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return json(415, { error: 'Send JSON.' })
  }

  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return json(413, { error: 'Message too long.' })
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'Invalid JSON.' })
  }
  const parsed = parseRequest(body)
  if (!parsed) return json(400, { error: 'Ask a question in a few words.' })

  if (!limiter.take(clientKey(request))) {
    return json(429, { error: RATE_LIMITED }, { 'Retry-After': '30' })
  }

  const encoder = new TextEncoder()
  const events = answer(deps, parsed.message, parsed.history, request.signal)
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await events.next()
        if (done) controller.close()
        else controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`))
      } catch (error) {
        console.error(JSON.stringify({ event: 'rexon-error', message: error instanceof Error ? error.message : 'unknown' }))
        controller.enqueue(encoder.encode(`${JSON.stringify({ type: 'error', message: 'Something went wrong.' })}\n`))
        controller.close()
      }
    },
    async cancel() {
      await events.return(undefined)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

/** Lets the widget check, without spending a message, whether RexoN is on. */
export function GET() {
  return json(process.env.REXON_DISABLED === '1' ? 503 : 200, {
    enabled: process.env.REXON_DISABLED !== '1',
    mode: config.targets.length ? 'llm' : 'local',
  })
}
