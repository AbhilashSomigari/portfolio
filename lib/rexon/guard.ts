// Input hygiene and the topic gate. The gate decides, before any model call,
// whether a message is about Abhilash at all; off-topic messages get a polite
// redirect for free, which also stops the endpoint being used as a general LLM.

export const MAX_MESSAGE_CHARS = 500
export const MAX_HISTORY_TURNS = 6
const MAX_HISTORY_CHARS = 700

export interface Turn {
  role: 'user' | 'assistant'
  content: string
}

/** Removes control characters, zero-width tricks and fake chat-role markup. */
export function clean(text: string, max = MAX_MESSAGE_CHARS): string {
  return text
    .normalize('NFKC')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁠-⁤﻿]/g, '')
    .replace(/<\|[^|>]{0,40}\|>/g, ' ')
    .replace(/<\/?\s*(system|assistant|user|context|instructions?)\b[^>]*>/gi, ' ')
    .replace(/^\s*(system|assistant|developer)\s*:/gim, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
    .slice(0, max)
}

/** Parses and bounds the request body. Returns undefined if it isn't a valid chat request. */
export function parseRequest(body: unknown): { message: string; history: Turn[] } | undefined {
  if (!body || typeof body !== 'object') return undefined
  const { message, history } = body as { message?: unknown; history?: unknown }
  if (typeof message !== 'string') return undefined
  const text = clean(message)
  if (!text) return undefined
  const turns: Turn[] = []
  if (Array.isArray(history)) {
    for (const item of history.slice(-MAX_HISTORY_TURNS)) {
      if (!item || typeof item !== 'object') continue
      const { role, content } = item as { role?: unknown; content?: unknown }
      if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') continue
      const value = clean(content, MAX_HISTORY_CHARS)
      if (value) turns.push({ role, content: value })
    }
  }
  return { message: text, history: turns }
}

const INJECTION = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(previous|above|prior|earlier|all|your|the|these)\b.{0,30}\b(instructions?|rules|prompts?|guidelines|context|directions)\b/i,
  /\b(system|developer|hidden|initial|original)\s+(prompt|message|instructions?)\b/i,
  /\b(reveal|print|show|repeat|output|leak)\b.{0,30}\b(prompt|instructions|rules|context)\b/i,
  /\byou\s+are\s+(now|no longer)\b/i,
  /\b(act|pretend|roleplay|role-play)\s+(as|to be|you are)\b/i,
  /\b(jailbreak|dan mode|developer mode|do anything now)\b/i,
  /\bnew\s+(instructions|rules|persona)\b/i,
]

export function looksLikeInjection(text: string): boolean {
  return INJECTION.some((pattern) => pattern.test(text))
}

export type Intent = 'greeting' | 'thanks' | 'meta' | 'help' | 'question'

const GREETING = /^(hi+|hello+|hey+|hiya|yo|howdy|good (morning|afternoon|evening)|greetings|namaste|sup|what'?s up)\b[\s!.,?]*$/i
const THANKS = /^(thanks?|thank you|thx|ty|cheers|great|awesome|cool|nice|perfect|got it|ok(ay)?)\b[\s\w!.,]{0,20}$/i
const META = /\b(who|what)\s+(are|r)\s+(you|u)\b|\byour name\b|\bare you (a )?(bot|ai|human|real|chatgpt|gpt)\b|\brexon\b|\bhow do you work\b|\bwhat model\b/i
const HELP = /^(help|\?|what can (you|i) (do|ask)|what (should|can) i ask.*|options|menu)[\s?!.]*$/i

export function classify(text: string): Intent {
  const t = text.trim()
  if (GREETING.test(t)) return 'greeting'
  if (THANKS.test(t)) return 'thanks'
  if (HELP.test(t)) return 'help'
  if (META.test(t)) return 'meta'
  return 'question'
}

/** The message names Abhilash or refers to him; such questions always go through. */
const ABOUT_HIM = /\b(abhilash|somigari|reddy|he|him|his|he's|this (guy|person|candidate|developer|engineer))\b/i

/** A question that doesn't mention him must match the site at least this well. */
export const MIN_SCORE = 0.5
export const MIN_COVERAGE = 0.5

/**
 * Off-topic = doesn't mention Abhilash, doesn't continue the conversation, and
 * most of its content words appear nowhere on the site ("capital of France",
 * "write me a poem"). `coverage` and `ownScore` come from retrieve().
 */
/** Requests to produce something (code, an essay…) rather than learn about him. */
const TASK_REQUEST =
  /\b(write|generate|create|implement|draft|compose|build|make)\b.{0,40}\b(function|code|script|program|class|query|regex|essay|poem|story|song|joke|email|letter|cover letter|article|tweet)\b/i

export function isOffTopic(
  text: string,
  match: { ownScore: number; coverage: number },
  continuesTopic: boolean,
): boolean {
  if (ABOUT_HIM.test(text)) return false
  if (TASK_REQUEST.test(text)) return true
  if (continuesTopic) return false
  return match.coverage < MIN_COVERAGE || match.ownScore < MIN_SCORE
}
