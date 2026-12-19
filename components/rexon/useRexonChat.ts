'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Mode, Source } from '@/lib/rexon/engine'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: Source[]
  mode?: Mode
  status: 'streaming' | 'done' | 'error'
}

const STORAGE_KEY = 'rexon:v1'
const KEEP = 20
const HISTORY_TURNS = 6

const CONTACT = '[contact Abhilash](/#contact)'
const ERRORS = {
  offline: `RexoN is offline right now. You can still ${CONTACT} directly.`,
  generic: `Something went wrong on my side. Please try again, or ${CONTACT} directly.`,
  network: `I couldn't reach the server. Check your connection and try again.`,
}

function load(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as ChatMessage[]
    if (!Array.isArray(parsed)) return []
    // A reload mid-answer leaves a half-written message; keep it as finished.
    return parsed
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map((m) => (m.status === 'streaming' ? { ...m, status: 'done' as const } : m))
  } catch {
    return []
  }
}

let counter = 0
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`

/** Chat state, the streaming request and session persistence for RexoN. */
export function useRexonChat({ onOffline }: { onOffline?: () => void } = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>(load)
  const [busy, setBusy] = useState(false)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => {
    if (busy) return
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-KEEP)))
    } catch {}
  }, [messages, busy])

  useEffect(() => () => controller.current?.abort(), [])

  const patch = useCallback((id: string, change: (m: ChatMessage) => Partial<ChatMessage>) => {
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, ...change(m) } : m)))
  }, [])

  const send = useCallback(
    async (text: string) => {
      const message = text.trim()
      if (!message || busy) return
      const history = messages
        .filter((m) => m.status === 'done' && m.content)
        .slice(-HISTORY_TURNS)
        .map((m) => ({ role: m.role, content: m.content }))
      const answerId = newId()
      setMessages((list) => [
        ...list,
        { id: newId(), role: 'user', content: message, status: 'done' },
        { id: answerId, role: 'assistant', content: '', status: 'streaming' },
      ])
      setBusy(true)
      const abort = new AbortController()
      controller.current = abort

      const request = () =>
        fetch('/api/rexon', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, history }),
          signal: abort.signal,
        })

      try {
        let response: Response
        try {
          response = await request()
        } catch (error) {
          if (abort.signal.aborted) throw error
          // One quiet retry for a dropped connection.
          await new Promise((resolve) => setTimeout(resolve, 600))
          response = await request()
        }

        if (!response.ok || !response.body) {
          let content = ERRORS.generic
          if (response.status === 503) {
            content = ERRORS.offline
            onOffline?.()
          } else if (response.status === 429 || response.status === 400 || response.status === 413) {
            const body = (await response.json().catch(() => ({}))) as { error?: string }
            if (body.error) content = body.error
          }
          patch(answerId, () => ({ content, status: 'error' }))
          return
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        while (true) {
          const { value, done } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          let newline: number
          while ((newline = buffer.indexOf('\n')) >= 0) {
            const line = buffer.slice(0, newline)
            buffer = buffer.slice(newline + 1)
            if (!line.trim()) continue
            const event = JSON.parse(line) as
              | { type: 'meta'; mode: Mode; sources: Source[] }
              | { type: 'delta'; text: string }
              | { type: 'done' }
              | { type: 'error'; message: string }
            if (event.type === 'meta') patch(answerId, () => ({ mode: event.mode, sources: event.sources }))
            else if (event.type === 'delta') patch(answerId, (m) => ({ content: m.content + event.text }))
            else if (event.type === 'error') {
              patch(answerId, (m) => ({ content: m.content || ERRORS.generic, status: m.content ? 'done' : 'error' }))
            }
          }
        }
        patch(answerId, (m) => (m.status === 'streaming' ? { status: m.content ? 'done' : 'error', content: m.content || ERRORS.generic } : {}))
      } catch {
        if (abort.signal.aborted) {
          patch(answerId, (m) => ({ status: 'done', content: m.content ? `${m.content} …` : '*Stopped.*' }))
        } else {
          patch(answerId, () => ({ content: ERRORS.network, status: 'error' }))
        }
      } finally {
        controller.current = null
        setBusy(false)
      }
    },
    [busy, messages, onOffline, patch],
  )

  const stop = useCallback(() => controller.current?.abort(), [])

  const clear = useCallback(() => {
    controller.current?.abort()
    setMessages([])
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {}
  }, [])

  return { messages, busy, send, stop, clear }
}
