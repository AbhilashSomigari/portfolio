// Retrieval for RexoN: BM25 over the knowledge chunks, with a hand-built
// synonym map so visitors' words ("race car", "weather", "degree") reach the
// site's words ("F1TENTH", "GOES-16", "M.S."). Small corpus, so it runs in
// well under a millisecond per query and needs no index on disk.
import type { Chunk } from './knowledge.ts'

const STOPWORDS = new Set(
  `a an and are as at be been but by can could did do does for from had has have how i if in into is it its
  me my of on or so such than that the their them then there these they this to was we were what when where
  which who whom why will with would you your yours about tell show give some any all more most also just like
  please know want let lets get got much many very really thing things there here does did doing done kind sort
  he his him himself he's abhilash abhilashs somigari reddy`
    .split(/\s+/)
    .filter(Boolean),
)

/** Request verbs that say what to do, not what about; they don't count toward topic coverage. */
const TASK_WORDS = new Set(
  tokenizeRaw('write create generate make compose draft code solve explain help give list summarize summarise translate calculate')
)

function tokenizeRaw(text: string): string[] {
  return text.split(/\s+/).filter(Boolean)
}

/** Lower-case word tokens with a light suffix strip, so "agents"/"agent" and "evaluating"/"evaluate" meet. */
export function tokenize(text: string): string[] {
  const words = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/’/g, "'")
    .match(/[a-z0-9]+(?:[.+#][a-z0-9]+)*/g)
  if (!words) return []
  const out: string[] = []
  for (const word of words) {
    if (STOPWORDS.has(word) || word.length < 2) continue
    out.push(stem(word))
  }
  return out
}

function stem(word: string): string {
  if (/\d/.test(word) || word.length <= 3) return word
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`
  if (word.endsWith('ing') && word.length >= 6) return word.slice(0, -3)
  if (word.endsWith('ed') && word.length >= 5) return word.slice(0, -2)
  if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us') && !word.endsWith('is')) return word.slice(0, -1)
  return word
}

/**
 * Visitor vocabulary → the site's vocabulary. Keys and values are plain words;
 * both sides are tokenised, so plurals and phrasing variants match.
 */
const SYNONYMS: Record<string, string> = {
  // Fast When Certain
  car: 'fast when certain f1tenth racing vehicle',
  race: 'fast when certain f1tenth racing',
  racing: 'fast when certain f1tenth',
  robot: 'robotics ros fast when certain f1tenth',
  robotics: 'ros fast when certain f1tenth',
  autonomous: 'fast when certain f1tenth robotics',
  driving: 'fast when certain f1tenth',
  lidar: 'fast when certain particle filter localization',
  uncertainty: 'fast when certain confidence',
  // GOES
  weather: 'goes cloud forecasting satellite',
  cloud: 'goes forecasting',
  clouds: 'goes forecasting',
  satellite: 'goes yolov5 satellite detection',
  forecast: 'goes cloud forecasting convlstm',
  forecasting: 'goes cloud convlstm',
  climate: 'goes cloud forecasting',
  // Rootline
  sre: 'rootline incident',
  incident: 'rootline sre',
  incidents: 'rootline sre',
  outage: 'rootline incident',
  devops: 'rootline sre kubernetes terraform',
  observability: 'rootline opentelemetry prometheus',
  flagship: 'rootline',
  // EvalForge
  eval: 'evaluation evalforge',
  evals: 'evaluation evalforge',
  evaluate: 'evaluation evalforge',
  benchmark: 'evaluation evalforge baseline',
  testing: 'tests evalforge evaluation',
  package: 'pypi evalforge',
  library: 'pypi evalforge',
  pypi: 'evalforge package',
  regression: 'evalforge',
  // XAI
  explainability: 'explainable xai grad cam faithfulness',
  explainable: 'xai grad cam',
  xai: 'explainable grad cam faithfulness',
  interpretability: 'explainable xai grad cam',
  detection: 'yolov5 detector',
  // Surgical
  surgery: 'surgical video gastrectomy sam3',
  surgical: 'video gastrectomy sam3 segmentation',
  medical: 'surgical brain mri gastrectomy',
  healthcare: 'surgical brain mri',
  segmentation: 'sam3 surgical',
  // Grid
  grid: 'power fault attack diagnosis',
  power: 'grid fault attack',
  cybersecurity: 'attack grid fault cyber physical security',
  security: 'attack grid cyber guardrails',
  // Brain Net
  paper: 'publication published brain net journal',
  publish: 'publication published paper brain net journal',
  published: 'publication paper brain net journal',
  publication: 'published paper brain net journal',
  publications: 'published paper brain net journal',
  journal: 'publication brain net',
  mri: 'brain net vgg19',
  brain: 'brain net mri vgg19',
  // Profile
  school: 'education university degree',
  university: 'education degree west virginia',
  college: 'education university degree',
  degree: 'education m.s b.tech',
  masters: 'education m.s computer science',
  master: 'education m.s computer science',
  bachelor: 'education b.tech',
  gpa: 'education',
  graduate: 'education m.s',
  graduated: 'education m.s december 2026',
  study: 'education coursework',
  studied: 'education coursework',
  cert: 'certifications',
  certificate: 'certifications',
  certified: 'certifications',
  job: 'experience role work',
  jobs: 'experience role work',
  work: 'experience role',
  worked: 'experience role',
  internship: 'intern experience sak informatics',
  intern: 'internship experience sak informatics',
  teaching: 'teaching assistant data driven wv',
  ta: 'teaching assistant',
  career: 'experience roles',
  hire: 'open roles availability contact',
  hiring: 'open roles availability contact',
  available: 'availability open roles',
  email: 'contact',
  phone: 'contact',
  reach: 'contact',
  resume: 'contact résumé',
  cv: 'resume contact',
  linkedin: 'contact',
  stack: 'skills technologies',
  tech: 'skills technologies stack',
  languages: 'skills python java',
  framework: 'skills',
  frameworks: 'skills',
  aws: 'skills cloud',
  llm: 'llms agents evaluation rag',
  llms: 'agents evaluation rag',
  ai: 'agents llms machine learning',
  agent: 'agents agentic langgraph rootline',
  agents: 'agentic langgraph rootline',
  agentic: 'agents langgraph rootline',
  rag: 'retrieval citewise debate',
  retrieval: 'rag',
  leetcode: 'coding profiles competitive programming',
  dsa: 'coding profiles competitive programming',
}

const EXPANSIONS = new Map<string, string[]>()
for (const [key, value] of Object.entries(SYNONYMS)) {
  if (!value) continue
  const [k] = tokenize(key)
  if (k) EXPANSIONS.set(k, tokenize(value))
}

/** Query tokens plus synonym expansions (expansions weigh less than the visitor's own words). */
export function expandQuery(text: string): Map<string, number> {
  const weights = new Map<string, number>()
  const add = (token: string, w: number) => weights.set(token, Math.max(weights.get(token) ?? 0, w))
  for (const token of tokenize(text)) {
    add(token, 1)
    for (const extra of EXPANSIONS.get(token) ?? []) add(extra, 0.6)
  }
  return weights
}

interface Doc {
  chunk: Chunk
  tf: Map<string, number>
  length: number
}

export interface Hit {
  chunk: Chunk
  score: number
}

export interface Index {
  docs: Doc[]
  df: Map<string, number>
  avgLength: number
}

/** Title and keywords count three times, so a chunk is found by what it's about. */
export function buildIndex(chunks: Chunk[]): Index {
  const df = new Map<string, number>()
  const docs = chunks.map((chunk) => {
    const tokens = [
      ...tokenize(chunk.text),
      ...Array(3).fill(tokenize(`${chunk.title} ${chunk.keywords}`)).flat(),
    ] as string[]
    const tf = new Map<string, number>()
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1)
    for (const t of tf.keys()) df.set(t, (df.get(t) ?? 0) + 1)
    return { chunk, tf, length: tokens.length }
  })
  const avgLength = docs.reduce((sum, d) => sum + d.length, 0) / Math.max(docs.length, 1)
  return { docs, df, avgLength }
}

const K1 = 1.2
const B = 0.6

export function search(index: Index, query: Map<string, number>, boostTopic?: string): Hit[] {
  const n = index.docs.length
  const hits: Hit[] = []
  for (const doc of index.docs) {
    let score = 0
    for (const [term, weight] of query) {
      const f = doc.tf.get(term)
      if (!f) continue
      const df = index.df.get(term) ?? 0
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5))
      score += weight * idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * doc.length) / index.avgLength)))
    }
    if (score > 0 && boostTopic && doc.chunk.topic === boostTopic) score *= 1.6
    // Overviews answer "what is X?" better than any one detail of X.
    if (score > 0 && /:(overview|all)$/.test(doc.chunk.id)) score *= 1.25
    if (score > 0) hits.push({ chunk: doc.chunk, score })
  }
  return hits.sort((a, b) => b.score - a.score)
}

/** Words that mean "the thing we were just talking about". */
const FOLLOW_UP = /\b(it|its|it's|that|this|those|them|they|their|the project|the paper|same|more|else|further|elaborate|explain|why|how so)\b/i

/** The message points back at the conversation ("tell me more", "why?"). */
export function refersBack(text: string): boolean {
  return FOLLOW_UP.test(text)
}

export interface RetrieveInput {
  question: string
  /** The previous user message, if any. */
  previousQuestion?: string
  /** Topic of the first source cited in the previous answer. */
  previousTopic?: string
}

export interface Retrieval {
  hits: Hit[]
  /** Best score for the question on its own, before follow-up blending. */
  ownScore: number
  /** Share of the question's content words that occur anywhere on the site (0–1). */
  coverage: number
  followUp: boolean
}

/**
 * Ranks chunks for a question. A short or pronoun-led follow-up ("what was
 * its accuracy?") borrows the previous question's terms at half weight and
 * boosts the topic the last answer was about.
 */
export function retrieve(index: Index, input: RetrieveInput, limit = 7): Retrieval {
  const own = expandQuery(input.question)
  const ownHits = search(index, own)
  const ownScore = ownHits[0]?.score ?? 0
  const tokens = tokenize(input.question)
  const words = tokens.length
  const content = tokens.filter((t) => !TASK_WORDS.has(t))
  const coverage = content.length ? content.filter((t) => index.df.has(t)).length / content.length : 0
  const followUp =
    Boolean(input.previousQuestion || input.previousTopic) && (FOLLOW_UP.test(input.question) || words <= 3)

  let hits = ownHits
  if (followUp) {
    const blended = new Map(own)
    for (const [term, w] of expandQuery(input.previousQuestion ?? '')) {
      blended.set(term, Math.max(blended.get(term) ?? 0, w * 0.5))
    }
    hits = search(index, blended, input.previousTopic)
  }
  return { hits: withCaveats(index, diversify(hits, limit)), ownScore, coverage, followUp }
}

/** At most four chunks from one topic, so a broad question sees more than one project. */
function diversify(hits: Hit[], limit: number): Hit[] {
  const perTopic = new Map<string, number>()
  const out: Hit[] = []
  for (const hit of hits) {
    const count = perTopic.get(hit.chunk.topic) ?? 0
    if (count >= 4) continue
    perTopic.set(hit.chunk.topic, count + 1)
    out.push(hit)
    if (out.length >= limit) break
  }
  return out
}

/**
 * Numbers travel with their caveats: when the best match is part of a case
 * study, that study's caveats chunk is always in the context.
 */
function withCaveats(index: Index, hits: Hit[]): Hit[] {
  const topic = hits[0]?.chunk.topic
  if (!topic) return hits
  const id = `${topic}:caveats`
  if (hits.some((hit) => hit.chunk.id === id)) return hits
  const caveats = index.docs.find((doc) => doc.chunk.id === id)
  return caveats ? [...hits, { chunk: caveats.chunk, score: 0 }] : hits
}
