'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/site'

type Kind = 'cmd' | 'alert' | 'tool' | 'out' | 'cause' | 'wait' | 'ok' | 'pass'

interface Line {
  kind: Kind
  text: string
  /** Trace span this line opens: [label, start, width] in % of the run. */
  span?: [string, number, number]
}

// A replay of one Rootline investigation, using the pipeline's real stages
// and evidence sources. Illustrative: no timings or counts are shown.
const SCRIPT: Line[] = [
  { kind: 'cmd', text: 'rootline investigate --incident checkout-5xx' },
  { kind: 'alert', text: 'alert       checkout 5xx ↑', span: ['alert', 0, 4] },
  { kind: 'out', text: '            ↳ symptoms only, no root cause' },
  { kind: 'tool', text: 'metrics     prometheus · errors, latency', span: ['prometheus', 6, 16] },
  { kind: 'tool', text: 'logs        structured · level=ERROR', span: ['logs', 10, 18] },
  { kind: 'out', text: '            ↳ payment_processor_error' },
  { kind: 'tool', text: 'traces      jaeger · checkout → payment', span: ['traces', 20, 20] },
  { kind: 'tool', text: 'changes     deploys + GitHub history', span: ['changes', 24, 14] },
  { kind: 'tool', text: 'runbooks    pgvector + FTS · RRF k=60', span: ['runbook rag', 34, 16] },
  { kind: 'cause', text: 'root cause  payment · availability', span: ['conclude', 52, 12] },
  { kind: 'out', text: '            ↳ cited: logs, traces' },
  { kind: 'wait', text: 'approval    waiting for a human…', span: ['approval', 66, 18] },
  { kind: 'ok', text: 'approved    runs at most once · audited', span: ['execute', 86, 8] },
  { kind: 'pass', text: 'eval gate   PASS', span: ['eval gate', 95, 5] },
]

const PREFIX: Record<Kind, string> = {
  cmd: '$',
  alert: '!',
  tool: '›',
  out: ' ',
  cause: '◆',
  wait: '…',
  ok: '✓',
  pass: '✓',
}

const COLOR: Record<Kind, string> = {
  cmd: 'text-p-text',
  alert: 'text-p-bad',
  tool: 'text-p-text-2',
  out: 'text-p-text-3',
  cause: 'text-p-accent',
  wait: 'text-p-warn',
  ok: 'text-p-good',
  pass: 'text-p-good',
}

const CHARS_PER_TICK = 3
const TICK_MS = 22
const LINE_PAUSE = 9 // ticks between lines
const END_PAUSE = 160 // ticks before replaying

/** State of the replay at tick n: how many lines are complete, and how much of the current one is typed. */
function frame(n: number) {
  let remaining = n
  for (let i = 0; i < SCRIPT.length; i++) {
    const ticks = Math.ceil(SCRIPT[i].text.length / CHARS_PER_TICK) + LINE_PAUSE
    if (remaining < ticks) return { line: i, chars: Math.min(SCRIPT[i].text.length, remaining * CHARS_PER_TICK), done: false }
    remaining -= ticks
  }
  return { line: SCRIPT.length, chars: 0, done: true }
}

const TOTAL = (() => {
  let ticks = 0
  for (const line of SCRIPT) ticks += Math.ceil(line.text.length / CHARS_PER_TICK) + LINE_PAUSE
  return ticks
})()

export function AgentRun() {
  // Server render and first paint show the finished run (nothing hidden);
  // the replay starts once the panel is on screen and motion is allowed.
  const [tick, setTick] = useState(TOTAL)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setInterval> | undefined
    let n = 0
    const start = () => {
      if (timer) return
      timer = setInterval(() => {
        n = n >= TOTAL + END_PAUSE ? 0 : n + 1
        setTick(Math.min(n, TOTAL))
      }, TICK_MS)
    }
    const stop = () => {
      clearInterval(timer)
      timer = undefined
    }
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop()))
    observer.observe(element)
    const onVisibility = () => (document.hidden ? stop() : element.getBoundingClientRect().bottom > 0 && start())
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const { line: current, chars, done } = frame(tick)
  const progress = done ? 100 : (tick / TOTAL) * 100

  return (
    <div ref={root} className="overflow-hidden rounded-p-lg border border-p-line-strong bg-p-surface shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)]">
      <div className="flex items-center gap-3 border-b border-p-line px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-p-line-strong" />
          <span className="size-2.5 rounded-full bg-p-line-strong" />
          <span className="size-2.5 rounded-full bg-p-line-strong" />
        </span>
        <span className="font-p-mono text-[0.7rem] text-p-text-3">rootline · investigation</span>
        <span className={cn('ml-auto font-p-mono text-[0.68rem]', done ? 'text-p-good' : 'text-p-warn')}>{done ? '● passed' : '● running'}</span>
      </div>

      <div
        className="min-h-[22rem] overflow-x-auto px-4 py-4 font-p-mono text-[0.7rem] leading-[1.7] sm:min-h-[24rem] sm:text-[0.78rem]"
        role="img"
        aria-label="Illustrative replay of a Rootline investigation: an alert, evidence from metrics, logs, traces, deploy history and runbooks, a cited root cause, a human approval, then the evaluation gate passes."
      >
        {SCRIPT.map((line, i) => {
          if (i > current) return null
          const text = i < current ? line.text : line.text.slice(0, chars)
          return (
            <div key={line.text} className={cn('whitespace-pre', COLOR[line.kind], line.kind === 'pass' && 'font-semibold')}>
              <span className="mr-2.5 inline-block w-3 text-center text-p-text-3">{PREFIX[line.kind]}</span>
              {text}
              {i === current && !done ? <span className="p-caret" aria-hidden="true" /> : null}
            </div>
          )
        })}
      </div>

      {/* Trace waterfall: each step opens a span as the run reaches it. */}
      <div className="border-t border-p-line px-4 pt-3 pb-4" aria-hidden="true">
        <div className="mb-2 flex justify-between font-p-mono text-[0.64rem] text-p-text-3">
          <span>trace</span>
          <span>illustrative replay</span>
        </div>
        <div className="relative space-y-[3px]">
          <div className="absolute inset-y-0 w-px bg-p-accent/60" style={{ left: `${progress}%` }} />
          {SCRIPT.filter((line) => line.span).map((line) => {
            const [label, start, width] = line.span!
            const index = SCRIPT.indexOf(line)
            const reached = done || index < current || (index === current && chars > 0)
            const grow = done || index < current ? 1 : index === current ? chars / line.text.length : 0
            return (
              <div key={label} className="flex items-center gap-2">
                <span className="w-[4.6rem] shrink-0 truncate font-p-mono text-[0.62rem] text-p-text-3">{label}</span>
                <span className="relative h-2.5 flex-1">
                  <span
                    className={cn(
                      'absolute inset-y-0 rounded-[2px] transition-[width] duration-100',
                      line.kind === 'alert' ? 'bg-p-bad' : line.kind === 'pass' || line.kind === 'ok' ? 'bg-p-good' : line.kind === 'wait' ? 'bg-p-warn' : line.kind === 'cause' ? 'bg-p-accent' : 'bg-p-text-3',
                      !reached && 'opacity-0',
                    )}
                    style={{ left: `${start}%`, width: `${Math.max(0.6, width * grow)}%` }}
                  />
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
