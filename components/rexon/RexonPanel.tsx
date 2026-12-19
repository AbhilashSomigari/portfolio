'use client'

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { ArrowUp, ArrowUpRight, RotateCcw, Square, X } from 'lucide-react'
import { parseMarkdown, plainText } from '@/lib/rexon/markdown'
import { cn } from '@/lib/site'
import { Markdown } from './Markdown'
import { RexonMark } from './RexonMark'
import { PANEL_FRAME } from './frame'
import { useRexonChat, type ChatMessage } from './useRexonChat'

const MAX_CHARS = 500

/** Opening prompts, then follow-ups after each answer (minus ones already asked). */
const SUGGESTIONS = [
  'What is Rootline?',
  'How does he evaluate LLM systems?',
  'Tell me about his research',
  'What did he study?',
  'Is he open to roles?',
  'How can I contact him?',
  'What is EvalForge?',
  'What did he build for the race car?',
  'Where has he worked?',
  'What are his core skills?',
]

/** RexoN's chat window: a panel on desktop, a full-height sheet on phones. */
export function RexonPanel({ onClose, onOffline }: { onClose: () => void; onOffline: () => void }) {
  const { messages, busy, send, stop, clear } = useRexonChat({ onOffline })
  const [draft, setDraft] = useState('')
  const titleId = useId()
  const inputId = useId()
  const input = useRef<HTMLTextAreaElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)

  useEffect(() => {
    input.current?.focus()
  }, [])

  // Follow the newest text while it streams.
  const last = messages[messages.length - 1]
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, last?.content])

  // Announce each answer once, when it's complete (not token by token). Text
  // already present when the panel opens isn't announced by live regions.
  const announcement =
    last?.role === 'assistant' && last.status !== 'streaming' && last.content
      ? plainText(parseMarkdown(last.content))
      : ''

  // Keep the textarea's height in step with its content (up to ~5 lines).
  useEffect(() => {
    const el = input.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`
  }, [draft])

  const submit = (text: string) => {
    if (!text.trim() || busy) return
    void send(text.slice(0, MAX_CHARS))
    setDraft('')
    input.current?.focus()
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    submit(draft)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit(draft)
    }
  }

  // Esc closes from anywhere inside the panel.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (panel.current?.contains(document.activeElement) || document.activeElement === document.body) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // On a phone the sheet covers the page, so following a link closes it.
  const onNavigate = () => {
    if (window.matchMedia('(max-width: 639px)').matches) onClose()
  }

  const asked = new Set(messages.filter((m) => m.role === 'user').map((m) => m.content))
  const followUps = SUGGESTIONS.filter((s) => !asked.has(s)).slice(0, 3)
  const empty = messages.length === 0

  return (
    <section
      ref={panel}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className={`${PANEL_FRAME} rexon-in flex flex-col`}
    >
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <RexonMark className="size-8 text-fg" orbit={busy} />
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-[0.95rem] font-semibold leading-tight tracking-tight">
            RexoN
          </h2>
          <p className="truncate text-[0.75rem] text-fg-3">Answers from Abhilash’s portfolio</p>
        </div>
        {!empty ? (
          <button
            type="button"
            onClick={clear}
            className="inline-flex size-9 items-center justify-center rounded-full text-fg-2 transition-colors hover:bg-surface-2 hover:text-fg"
            aria-label="Clear conversation"
            title="Clear conversation"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className="inline-flex size-9 items-center justify-center rounded-full text-fg-2 transition-colors hover:bg-surface-2 hover:text-fg"
          aria-label="Close RexoN"
          title="Close (Esc)"
        >
          <X className="size-[18px]" aria-hidden="true" />
        </button>
      </header>

      <div ref={scroller} className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        {empty ? (
          <div className="flex min-h-full flex-col justify-end gap-4">
            <div>
              <p className="text-[1.05rem] font-semibold tracking-tight">Hi, I’m RexoN.</p>
              <p className="mt-1.5 text-[0.9rem] leading-relaxed text-fg-2">
                Ask me about Abhilash’s projects, research, experience or skills. I answer only from this site and link
                every answer to its source.
              </p>
            </div>
            <Suggestions items={SUGGESTIONS.slice(0, 6)} onPick={submit} disabled={busy} label="Suggested questions" />
          </div>
        ) : (
          <ol className="space-y-4" aria-label="Conversation">
            {messages.map((message, index) => (
              <Message
                key={message.id}
                message={message}
                onNavigate={onNavigate}
                followUps={
                  index === messages.length - 1 && message.role === 'assistant' && message.status !== 'streaming'
                    ? followUps
                    : undefined
                }
                onPick={submit}
              />
            ))}
          </ol>
        )}
      </div>

      <form onSubmit={onSubmit} className="border-t border-line p-3">
        <label htmlFor={inputId} className="sr-only">
          Ask RexoN a question
        </label>
        <div className="flex items-end gap-2 rounded-2xl border border-line-strong bg-bg px-3 py-2 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
          <textarea
            ref={input}
            id={inputId}
            value={draft}
            onChange={(event) => setDraft(event.target.value.slice(0, MAX_CHARS))}
            onKeyDown={onKeyDown}
            rows={1}
            maxLength={MAX_CHARS}
            placeholder="Ask about Abhilash’s work…"
            className="rexon-input max-h-[132px] min-h-6 flex-1 resize-none bg-transparent py-1 text-[0.95rem] leading-6 text-fg outline-none placeholder:text-fg-3"
            autoComplete="off"
            enterKeyHint="send"
          />
          {busy ? (
            <button
              type="button"
              onClick={stop}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-fg text-bg"
              aria-label="Stop answering"
              title="Stop"
            >
              <Square className="size-3 fill-current" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink transition-opacity disabled:opacity-40"
              aria-label="Send"
              title="Send (Enter)"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <p className="mt-2 flex justify-between gap-3 px-1 text-[0.75rem] leading-snug text-fg-3">
          <span>Answers come from this site and can be wrong. Please don’t share personal details.</span>
          {draft.length > MAX_CHARS - 100 ? (
            <span className="shrink-0 tabular-nums">
              {draft.length}/{MAX_CHARS}
            </span>
          ) : null}
        </p>
      </form>

      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </section>
  )
}

function Suggestions({
  items,
  onPick,
  disabled,
  label,
}: {
  items: string[]
  onPick: (text: string) => void
  disabled: boolean
  label: string
}) {
  if (items.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-2" aria-label={label}>
      {items.map((item) => (
        <li key={item}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(item)}
            className="rounded-full border border-line px-3 py-1.5 text-left text-[0.85rem] text-fg-2 transition-colors hover:border-accent hover:text-fg disabled:opacity-50"
          >
            {item}
          </button>
        </li>
      ))}
    </ul>
  )
}

function Message({
  message,
  followUps,
  onPick,
  onNavigate,
}: {
  message: ChatMessage
  followUps?: string[]
  onPick: (text: string) => void
  onNavigate: () => void
}) {
  if (message.role === 'user') {
    return (
      <li className="flex justify-end">
        <p className="sr-only">You asked:</p>
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-3.5 py-2 text-[0.92rem] leading-relaxed text-accent-ink">
          {message.content}
        </div>
      </li>
    )
  }

  const waiting = message.status === 'streaming' && !message.content
  return (
    <li className="space-y-2.5">
      <p className="sr-only">RexoN answered:</p>
      <div
        className={cn(
          'max-w-[92%] break-words rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-2.5 text-[0.92rem] leading-relaxed text-fg-2',
          message.status === 'error' && 'border border-line-strong',
        )}
        aria-busy={message.status === 'streaming'}
      >
        {waiting ? (
          <span className="flex h-6 items-center gap-1">
            <span className="sr-only">RexoN is typing</span>
            <span className="rexon-dot size-1.5 rounded-full bg-fg-3" aria-hidden="true" />
            <span className="rexon-dot size-1.5 rounded-full bg-fg-3" aria-hidden="true" />
            <span className="rexon-dot size-1.5 rounded-full bg-fg-3" aria-hidden="true" />
          </span>
        ) : (
          <Markdown text={message.content} onNavigate={onNavigate} />
        )}
      </div>

      {message.status !== 'streaming' && message.sources && message.sources.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="label mr-0.5">{message.mode === 'local' ? 'From the site' : 'Sources'}</span>
          {message.sources.map((source) => (
            <Link
              key={source.href}
              href={source.href}
              onClick={onNavigate}
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[0.75rem] font-medium text-fg-2 transition-colors hover:border-accent hover:text-fg"
            >
              {source.title}
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          ))}
        </div>
      ) : null}

      {followUps ? <Suggestions items={followUps} onPick={onPick} disabled={false} label="Follow-up questions" /> : null}
    </li>
  )
}
