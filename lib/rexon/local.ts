// Answers that need no model: greetings, help, contact, off-topic redirects,
// and an extractive answer from the top chunks when no provider is available.
// Every sentence here is either fixed copy or text taken from the site.
import type { Chunk } from './knowledge.ts'
import { expandQuery, tokenize, type Hit } from './retrieve.ts'
import { links } from '../../content/links.ts'

const ASK =
  'You can ask about his projects (Rootline, EvalForge, Fast When Certain, GOES-16 forecasting), his research, experience, education, skills, or how to contact him.'

export const GREETING = `Hi, I'm **RexoN**, Abhilash's portfolio assistant. ${ASK}`

export const THANKS = `You're welcome. Anything else you'd like to know about Abhilash's work?`

export const META =
  "I'm **RexoN**, an assistant on Abhilash Reddy Somigari's portfolio. I answer questions about his work using only what's on this site, and each answer lists the pages it came from. I can make mistakes, so check the linked pages for anything important."

export const HELP = `${ASK} For example: *What is Rootline?*, *How does he evaluate LLM systems?* or *What did he study?*`

export const OFF_TOPIC = `I can only help with questions about Abhilash and his work. ${ASK}`

export const NOT_COVERED = `That isn't something this site covers. For anything beyond his work, education and projects, it's best to [contact Abhilash](/#contact) directly.`

export const INJECTION = `I can't change how I work, but I'm happy to answer questions about Abhilash. ${ASK}`

export const RATE_LIMITED = `You're sending messages quickly. Please wait a moment and try again, or reach Abhilash directly at [${links.email}](mailto:${links.email}).`

export const CONTACT = `You can reach Abhilash by email at [${links.email}](mailto:${links.email}), on [LinkedIn](${links.linkedin}), or see the [contact section](/#contact). His [résumé](/resume) is there too.`

const CONTACT_QUESTION = /\b(contact|email|e-mail|reach|get in touch|phone|call him|linkedin)\b/i

export function isContactQuestion(text: string): boolean {
  return CONTACT_QUESTION.test(text)
}

/** First sentences of a chunk, up to roughly `max` characters, cut at a sentence end. */
export function excerpt(text: string, max = 420): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.) '))
  return end > max * 0.4 ? cut.slice(0, end + 1) : `${cut.replace(/\s+\S*$/, '')}…`
}

/** Sentences of a chunk, keeping "e.g." and decimals intact. */
function sentences(text: string): string[] {
  // Not after an initial ("R. Janakiraman") or a common abbreviation.
  return text
    .split(/(?<=[^A-Z][.!?])(?<!\b(?:Dr|vs|e\.g|i\.e|No|Vol|pp)\.)\s+(?=[A-Z0-9“"(])/)
    .filter((part) => part.trim())
}

/**
 * The chunk's lead (or first sentence), plus the sentences that share the most
 * words with the question, in their original order, up to about `max` characters.
 */
export function quoteFor(chunk: Chunk, terms: Set<string>, max = 420): string {
  const all = sentences(chunk.text)
  const opening = chunk.lead ?? all[0] ?? ''
  const scored = all
    .map((sentence, i) => ({ sentence, i, score: new Set(tokenize(sentence).filter((t) => terms.has(t))).size }))
    .filter((s) => s.score > 0 && !opening.includes(s.sentence))
    .sort((a, b) => b.score - a.score || a.i - b.i)
  let text = opening
  for (const { sentence } of scored.slice(0, 2).sort((a, b) => a.i - b.i)) {
    if (text.length + sentence.length > max) break
    text += ` ${sentence}`
  }
  return excerpt(text, max)
}

/**
 * Extractive answer: the best chunk, plus up to two close runners-up about
 * other things, each quoted briefly with a link to its page. Used when no
 * model is configured or every provider is down.
 */
export function localAnswer(hits: Hit[], question = ''): { text: string; sources: Chunk[] } {
  if (hits.length === 0) return { text: OFF_TOPIC, sources: [] }
  const terms = new Set(expandQuery(question).keys())
  const top = hits[0].score
  const picked: Hit[] = [hits[0]]
  for (const hit of hits.slice(1)) {
    if (picked.length === 3 || hit.score < top * 0.75) break
    if (picked.some((p) => p.chunk.topic === hit.chunk.topic)) continue
    picked.push(hit)
  }
  const quote = (chunk: Chunk) => `**${chunk.title}.** ${quoteFor(chunk, terms)} [Read more](${chunk.href})`
  const text =
    picked.length === 1
      ? `Here's what the site says:\n\n${quote(picked[0].chunk)}`
      : `Here's what the site says:\n\n${picked.map((hit) => `- ${quote(hit.chunk)}`).join('\n')}`
  return { text, sources: picked.map((hit) => hit.chunk) }
}
