// The answer pipeline, independent of HTTP so it can be tested directly:
// classify → guard → retrieve → (cache | model stream | local answer).
import { buildKnowledge, type Chunk, type RepoSummary } from './knowledge.ts'
import { buildIndex, refersBack, retrieve, tokenize, type Hit, type Index } from './retrieve.ts'
import { classify, isOffTopic, looksLikeInjection, type Turn } from './guard.ts'
import { buildMessages } from './prompt.ts'
import { NoProviderError, PartialStreamError, streamCompletion, type StreamOptions, type Target } from './providers.ts'
import { AnswerCache, DailyBudget, normaliseQuestion } from './limits.ts'
import { OutputNormalizer } from './normalize.ts'
import * as copy from './local.ts'

export interface Source {
  title: string
  href: string
}

export type Mode = 'llm' | 'local'

export type RexonEvent =
  | { type: 'meta'; mode: Mode; sources: Source[] }
  | { type: 'delta'; text: string }
  | { type: 'done' }

export interface EngineDeps {
  index: Index
  targets: Target[]
  budget: DailyBudget
  cache: AnswerCache<{ text: string; sources: Source[] }>
  streamOptions?: StreamOptions
  log?: (entry: Record<string, unknown>) => void
}

export function createIndex(otherRepos: RepoSummary[] = []): Index {
  return buildIndex(buildKnowledge(otherRepos))
}

/** Up to three distinct pages, from hits close to the best one. */
export function sourcesFrom(hits: Hit[]): Source[] {
  const top = hits[0]?.score ?? 0
  const seen = new Set<string>()
  const out: Source[] = []
  for (const hit of hits) {
    if (hit.score < top * 0.4) break
    const page = hit.chunk.href.split('#')[0] || hit.chunk.href
    if (seen.has(page)) continue
    seen.add(page)
    out.push({ title: pageTitle(hit.chunk), href: hit.chunk.href })
    if (out.length === 3) break
  }
  return out
}

/** "Rootline · Results" → "Rootline"; profile chunks keep their own title. */
function pageTitle(chunk: Chunk): string {
  return chunk.href.startsWith('/work/') ? chunk.title.split(' · ')[0] : chunk.title
}

function* fixed(text: string, sources: Source[] = []): Generator<RexonEvent> {
  yield { type: 'meta', mode: 'local', sources }
  yield { type: 'delta', text }
  yield { type: 'done' }
}

export async function* answer(
  deps: EngineDeps,
  message: string,
  history: Turn[],
  signal?: AbortSignal,
): AsyncGenerator<RexonEvent> {
  const log = deps.log ?? (() => {})
  const intent = classify(message)
  if (intent !== 'question') {
    log({ outcome: intent })
    const text = { greeting: copy.GREETING, thanks: copy.THANKS, help: copy.HELP, meta: copy.META }[intent]
    yield* fixed(text)
    return
  }
  if (looksLikeInjection(message)) {
    log({ outcome: 'injection' })
    yield* fixed(copy.INJECTION)
    return
  }

  const previousQuestion = [...history].reverse().find((turn) => turn.role === 'user')?.content
  const previousTopic = previousQuestion ? retrieve(deps.index, { question: previousQuestion }).hits[0]?.chunk.topic : undefined
  const result = retrieve(deps.index, { question: message, previousQuestion, previousTopic })
  const continuesTopic = history.length > 0 && result.followUp && refersBack(message)

  if (copy.isContactQuestion(message) && tokenize(message).length <= 6) {
    log({ outcome: 'contact' })
    yield* fixed(copy.CONTACT, [{ title: 'Contact', href: '/#contact' }])
    return
  }
  if (isOffTopic(message, result, continuesTopic)) {
    log({ outcome: 'off-topic' })
    yield* fixed(copy.OFF_TOPIC)
    return
  }
  if (result.hits.length === 0) {
    log({ outcome: 'not-covered' })
    yield* fixed(copy.NOT_COVERED, [{ title: 'Contact', href: '/#contact' }])
    return
  }

  const sources = sourcesFrom(result.hits)
  const cacheKey = history.length === 0 ? normaliseQuestion(message) : undefined
  const cached = cacheKey ? deps.cache.get(cacheKey) : undefined
  if (cached) {
    log({ outcome: 'cache' })
    yield { type: 'meta', mode: 'llm', sources: cached.sources }
    yield { type: 'delta', text: cached.text }
    yield { type: 'done' }
    return
  }

  const local = () => copy.localAnswer(result.hits, message)
  if (deps.targets.length === 0 || !deps.budget.take()) {
    log({ outcome: deps.targets.length === 0 ? 'local:no-provider' : 'local:budget' })
    const fallback = local()
    yield* fixed(fallback.text, sourcesFrom(result.hits))
    return
  }

  const started = Date.now()
  let text = ''
  let provider = ''
  const normalizer = new OutputNormalizer()
  try {
    const messages = buildMessages(message, history, result.hits.map((hit) => hit.chunk))
    for await (const event of streamCompletion(deps.targets, messages, { ...deps.streamOptions, signal })) {
      if (event.type === 'start') {
        provider = `${event.provider}/${event.model}`
        yield { type: 'meta', mode: 'llm', sources }
        continue
      }
      const cleaned = normalizer.push(event.text)
      const delta = text ? cleaned : cleaned.trimStart()
      if (!delta) continue
      text += delta
      yield { type: 'delta', text: delta }
    }
    const tail = normalizer.flush().trimEnd()
    if (tail) {
      text += tail
      yield { type: 'delta', text: tail }
    }
    log({ outcome: 'llm', provider, ms: Date.now() - started, chars: text.length })
    if (cacheKey && text.trim()) deps.cache.set(cacheKey, { text, sources })
    yield { type: 'done' }
  } catch (error) {
    if (error instanceof NoProviderError) {
      log({ outcome: 'local:providers-failed', attempts: error.attempts })
      yield* fixed(local().text, sources)
      return
    }
    if (error instanceof PartialStreamError) {
      log({ outcome: 'partial', provider })
      yield {
        type: 'delta',
        text: `${normalizer.flush()}\n\n*The answer was cut off. Here's what the site says instead:*\n\n${local().text.replace(/^Here's what the site says:\n\n/, '')}`,
      }
      yield { type: 'done' }
      return
    }
    throw error
  }
}
