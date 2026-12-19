// In-memory limits and cache. On serverless each instance keeps its own
// counters, so these are best-effort; the hard ceiling on cost is that the
// configured providers are free plans (see README, "RexoN").

/** Sliding-window limiter keyed by client (hashed IP). */
export class RateLimiter {
  private hits = new Map<string, number[]>()
  private readonly perMinute: number
  private readonly perDay: number
  private readonly now: () => number

  constructor(perMinute: number, perDay: number, now: () => number = Date.now) {
    this.perMinute = perMinute
    this.perDay = perDay
    this.now = now
  }

  /** Records a request and returns whether it is allowed. */
  take(key: string): boolean {
    const t = this.now()
    const recent = (this.hits.get(key) ?? []).filter((at) => t - at < 86_400_000)
    const lastMinute = recent.filter((at) => t - at < 60_000).length
    if (lastMinute >= this.perMinute || recent.length >= this.perDay) {
      this.hits.set(key, recent)
      return false
    }
    recent.push(t)
    this.hits.set(key, recent)
    if (this.hits.size > 5000) this.prune(t)
    return true
  }

  private prune(t: number) {
    for (const [key, times] of this.hits) {
      if (times.every((at) => t - at >= 86_400_000)) this.hits.delete(key)
    }
  }
}

/** Counts model calls per UTC day; once spent, answers come from local retrieval. */
export class DailyBudget {
  private day = ''
  private used = 0
  private readonly limit: number
  private readonly now: () => number

  constructor(limit: number, now: () => number = Date.now) {
    this.limit = limit
    this.now = now
  }

  take(): boolean {
    const today = new Date(this.now()).toISOString().slice(0, 10)
    if (today !== this.day) {
      this.day = today
      this.used = 0
    }
    if (this.used >= this.limit) return false
    this.used += 1
    return true
  }
}

/** Small LRU with expiry for answers to first-turn questions. */
export class AnswerCache<T> {
  private entries = new Map<string, { value: T; expires: number }>()
  private readonly max: number
  private readonly ttlMs: number
  private readonly now: () => number

  constructor(max: number, ttlMs: number, now: () => number = Date.now) {
    this.max = max
    this.ttlMs = ttlMs
    this.now = now
  }

  get(key: string): T | undefined {
    const entry = this.entries.get(key)
    if (!entry) return undefined
    if (entry.expires <= this.now()) {
      this.entries.delete(key)
      return undefined
    }
    // Refresh recency.
    this.entries.delete(key)
    this.entries.set(key, entry)
    return entry.value
  }

  set(key: string, value: T) {
    this.entries.delete(key)
    this.entries.set(key, { value, expires: this.now() + this.ttlMs })
    while (this.entries.size > this.max) {
      const oldest = this.entries.keys().next().value
      if (oldest === undefined) break
      this.entries.delete(oldest)
    }
  }
}

/** Cache key: case, punctuation and spacing don't make a new question. */
export function normaliseQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
