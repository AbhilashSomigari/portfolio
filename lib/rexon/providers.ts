// Provider-agnostic streaming over OpenAI-compatible chat completions.
// One adapter (fetch + SSE parsing, no SDK) serves every provider; the
// registry below only differs in base URL, key, models and extra fields.
// Targets are tried in order; a model that fails before its first token hands
// over to the next, and a rate-limited model sits out a cool-down.
import type { ChatMessage } from './prompt.ts'

export interface Target {
  provider: string
  model: string
  baseUrl: string
  apiKey: string
  headers?: Record<string, string>
  /** Provider-specific request fields. */
  extra?: Record<string, unknown>
}

interface ProviderSpec {
  baseUrl: string
  keyVar: string
  modelsVar: string
  /** Used when the models variable is unset. Empty = the provider needs explicit models. */
  defaultModels: string[]
  /** Return an error message to refuse a model id (e.g. anything that could bill). */
  check?: (model: string) => string | undefined
  extra?: (model: string) => Record<string, unknown> | undefined
  headers?: (siteUrl: string) => Record<string, string>
}

// Model ids checked against the providers' model lists, and each answered a
// test request, on 2026-12-18 (OpenRouter's free pool varies; GLM and Gemma
// 26B were rate-limited upstream that day).
export const PROVIDERS: Record<string, ProviderSpec> = {
  groq: {
    baseUrl: 'https://api.groq.com/openai/v1',
    keyVar: 'GROQ_API_KEY',
    modelsVar: 'GROQ_MODELS',
    defaultModels: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'],
    // gpt-oss returns its reasoning separately; leave it out and keep it short.
    extra: (model) => (model.startsWith('openai/gpt-oss') ? { include_reasoning: false, reasoning_effort: 'low' } : undefined),
  },
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    keyVar: 'OPENROUTER_API_KEY',
    modelsVar: 'OPENROUTER_MODELS',
    defaultModels: ['nvidia/nemotron-3-ultra-550b-a55b:free', 'nvidia/nemotron-3.5-super-vl:free', 'google/gemma-4-31b-it:free'],
    // Only zero-price variants: a paid model can never be called by mistake.
    check: (model) => (model.endsWith(':free') ? undefined : `OpenRouter model "${model}" is not a :free variant`),
    extra: () => ({ reasoning: { exclude: true } }),
    headers: (siteUrl) => ({ 'HTTP-Referer': siteUrl, 'X-Title': 'RexoN' }),
  },
  // Free "Experiment" plan (phone-verified, no card): generous limits, but
  // requests may be used for training (only public site text is ever sent).
  mistral: {
    baseUrl: 'https://api.mistral.ai/v1',
    keyVar: 'MISTRAL_API_KEY',
    modelsVar: 'MISTRAL_MODELS',
    defaultModels: ['mistral-medium-latest', 'mistral-small-latest'],
  },
  // Supported but off by default: the free tier uses prompts to improve Google
  // products and its terms restrict serving users in the EEA, UK and Switzerland.
  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    keyVar: 'GEMINI_API_KEY',
    modelsVar: 'GEMINI_MODELS',
    defaultModels: [],
  },
  // Supported but off by default: build.nvidia.com's free endpoints are for
  // prototyping and evaluation, not production traffic.
  nvidia: {
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    keyVar: 'NVIDIA_API_KEY',
    modelsVar: 'NVIDIA_MODELS',
    defaultModels: [],
  },
}

/**
 * Groq is fastest; OpenRouter's free pool backs it up. Mistral, Gemini and NVIDIA
 * run only when listed in REXON_PROVIDERS (Mistral's free plan must be activated
 * in its console first, or every call returns 402).
 */
export const DEFAULT_ORDER = ['groq', 'openrouter']

const list = (value: string | undefined) =>
  (value ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

/** Ordered model targets from the environment, plus any configuration problems found. */
export function loadTargets(
  env: Record<string, string | undefined>,
  siteUrl = 'https://abhilashsomigari.me',
): { targets: Target[]; problems: string[] } {
  const targets: Target[] = []
  const problems: string[] = []
  const order = env.REXON_PROVIDERS ? list(env.REXON_PROVIDERS) : DEFAULT_ORDER
  for (const name of order) {
    const spec = PROVIDERS[name.toLowerCase()]
    if (!spec) {
      problems.push(`Unknown provider "${name}"`)
      continue
    }
    const apiKey = env[spec.keyVar]?.trim()
    if (!apiKey) continue
    const models = env[spec.modelsVar] ? list(env[spec.modelsVar]) : spec.defaultModels
    if (models.length === 0) problems.push(`${spec.modelsVar} must name at least one model`)
    for (const model of models) {
      const problem = spec.check?.(model)
      if (problem) {
        problems.push(problem)
        continue
      }
      targets.push({
        provider: name.toLowerCase(),
        model,
        baseUrl: spec.baseUrl,
        apiKey,
        headers: spec.headers?.(siteUrl),
        extra: spec.extra?.(model),
      })
    }
  }
  return { targets, problems }
}

/** No model produced a first token. */
export class NoProviderError extends Error {
  readonly attempts: string[]
  constructor(attempts: string[]) {
    super(`No provider answered (${attempts.join('; ') || 'none configured'})`)
    this.attempts = attempts
  }
}

/** A stream broke after text had already been sent. */
export class PartialStreamError extends Error {}

const cooldowns = new Map<string, number>()
const keyOf = (t: Target) => `${t.provider}/${t.model}`

export function resetCooldowns() {
  cooldowns.clear()
}

export interface StreamOptions {
  fetchImpl?: typeof fetch
  signal?: AbortSignal
  /** Time allowed for a model to produce its first token. */
  firstTokenMs?: number
  /** Time allowed for the whole answer. */
  totalMs?: number
  maxTokens?: number
  now?: () => number
}

export type StreamEvent = { type: 'start'; provider: string; model: string } | { type: 'delta'; text: string }

/**
 * Streams the first answer any target gives. Yields `start` once a model has
 * produced its first token, then `delta`s. Throws NoProviderError if every
 * target fails before that, PartialStreamError if a stream breaks midway.
 */
export async function* streamCompletion(
  targets: Target[],
  messages: ChatMessage[],
  options: StreamOptions = {},
): AsyncGenerator<StreamEvent> {
  const doFetch = options.fetchImpl ?? fetch
  const now = options.now ?? Date.now
  const attempts: string[] = []

  for (const target of targets) {
    if (options.signal?.aborted) break
    const until = cooldowns.get(keyOf(target))
    if (until && until > now()) {
      attempts.push(`${keyOf(target)}: cooling down`)
      continue
    }

    const controller = new AbortController()
    const abort = () => controller.abort()
    options.signal?.addEventListener('abort', abort, { once: true })
    const firstTimer = setTimeout(abort, options.firstTokenMs ?? 8000)
    const totalTimer = setTimeout(abort, options.totalMs ?? 30000)
    let started = false

    try {
      const response = await doFetch(`${target.baseUrl}/chat/completions`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${target.apiKey}`,
          ...target.headers,
        },
        body: JSON.stringify({
          model: target.model,
          messages,
          stream: true,
          temperature: 0.2,
          max_tokens: options.maxTokens ?? 450,
          ...target.extra,
        }),
      })
      if (!response.ok || !response.body) {
        if (response.status === 429) cooldowns.set(keyOf(target), now() + 60_000)
        // A bad key, a missing model or an inactive plan (402) won't fix itself within the hour.
        if ([401, 402, 403, 404].includes(response.status)) {
          cooldowns.set(keyOf(target), now() + 3_600_000)
        }
        attempts.push(`${keyOf(target)}: HTTP ${response.status}`)
        await response.body?.cancel().catch(() => {})
        continue
      }

      const thinking = new ThinkFilter()
      for await (const text of readSse(response.body)) {
        const visible = thinking.push(text)
        if (!visible) continue
        if (!started) {
          started = true
          clearTimeout(firstTimer)
          yield { type: 'start', provider: target.provider, model: target.model }
        }
        yield { type: 'delta', text: visible }
      }
      if (started) return
      attempts.push(`${keyOf(target)}: empty answer`)
    } catch (error) {
      if (started) throw new PartialStreamError(error instanceof Error ? error.message : String(error))
      attempts.push(`${keyOf(target)}: ${controller.signal.aborted ? 'timed out' : 'network error'}`)
    } finally {
      clearTimeout(firstTimer)
      clearTimeout(totalTimer)
      options.signal?.removeEventListener('abort', abort)
    }
  }
  throw new NoProviderError(attempts)
}

/** Content deltas from an OpenAI-style SSE body. Reasoning fields are ignored. */
export async function* readSse(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let newline: number
      while ((newline = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, newline).trim()
        buffer = buffer.slice(newline + 1)
        if (!line.startsWith('data:')) continue
        const data = line.slice(5).trim()
        if (data === '[DONE]') return
        let parsed: { choices?: { delta?: { content?: unknown } }[]; error?: { message?: string } }
        try {
          parsed = JSON.parse(data)
        } catch {
          continue
        }
        if (parsed.error) throw new Error(parsed.error.message ?? 'provider error')
        const content = parsed.choices?.[0]?.delta?.content
        if (typeof content === 'string' && content) yield content
      }
    }
  } finally {
    reader.releaseLock()
  }
}

/** Drops <think>…</think> spans that some open models put in their content. */
export class ThinkFilter {
  private inside = false
  private pending = ''

  push(text: string): string {
    let input = this.pending + text
    this.pending = ''
    let out = ''
    while (input) {
      if (this.inside) {
        const end = input.indexOf('</think>')
        if (end < 0) {
          this.pending = input.slice(-7)
          return out
        }
        input = input.slice(end + 8)
        this.inside = false
      } else {
        const start = input.indexOf('<think>')
        if (start < 0) {
          // Hold back a possible partial "<think" at the end.
          const partial = input.lastIndexOf('<')
          if (partial >= 0 && partial > input.length - 7 && '<think>'.startsWith(input.slice(partial))) {
            out += input.slice(0, partial)
            this.pending = input.slice(partial)
          } else out += input
          return out
        }
        out += input.slice(0, start)
        input = input.slice(start + 7)
        this.inside = true
      }
    }
    return out
  }
}
