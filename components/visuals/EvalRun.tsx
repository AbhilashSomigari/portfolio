'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/site'
import { plexMono } from '@/lib/fonts'

type Kind = 'cmd' | 'cont' | 'info' | 'task' | 'grade' | 'head' | 'gate' | 'pass'

interface Line {
  kind: Kind
  text: string
}

// A replay of EvalForge's own example suite (examples/suites/customer_support.yaml):
// its real task ids, grader names and gate thresholds. It shows pass marks only,
// never measured values, so nothing here is a result.
const SCRIPT: Line[] = [
  { kind: 'cmd', text: 'evalforge run \\' },
  { kind: 'cont', text: '  --suite examples/suites/customer_support.yaml \\' },
  { kind: 'cont', text: '  --agent "python examples/agents/demo_agent.py"' },
  { kind: 'info', text: 'suite  customer-support-regression · 2 trials/task' },
  { kind: 'task', text: 'task   order-status   lookup_order' },
  { kind: 'grade', text: '✓ tool_correctness  ✓ answer_content' },
  { kind: 'grade', text: '✓ rag_groundedness  ✓ hallucination_guard' },
  { kind: 'task', text: 'task   refund   lookup_order → issue_refund' },
  { kind: 'grade', text: '✓ tool_correctness  ✓ tool_arguments' },
  { kind: 'grade', text: '✓ answer_content    ✓ rag_groundedness' },
  { kind: 'head', text: 'gates' },
  { kind: 'gate', text: '✓ task_success        >= 0.90' },
  { kind: 'gate', text: '✓ tool_correctness    >= 0.95' },
  { kind: 'gate', text: '✓ hallucination_rate  <= 0.05' },
  { kind: 'gate', text: '✓ avg_cost_usd        <= 0.02' },
  { kind: 'pass', text: 'PASS   every gate met · merge allowed' },
]

const COLOR: Record<Kind, string> = {
  cmd: 'text-fg',
  cont: 'text-fg',
  info: 'text-fg-3',
  task: 'text-fg-2',
  grade: 'text-good',
  head: 'text-fg-3',
  gate: 'text-good',
  pass: 'text-good font-medium',
}

const CHARS_PER_TICK = 3
const TICK_MS = 22
const LINE_PAUSE = 8 // ticks after each line
const END_PAUSE = 170 // ticks before the replay starts again

const ticksFor = (line: Line) => Math.ceil(line.text.length / CHARS_PER_TICK) + LINE_PAUSE
const TOTAL = SCRIPT.reduce((sum, line) => sum + ticksFor(line), 0)

/** Where the replay is at tick n: the line being typed and how much of it is shown. */
function frame(n: number) {
  let remaining = n
  for (let i = 0; i < SCRIPT.length; i++) {
    const ticks = ticksFor(SCRIPT[i])
    if (remaining < ticks) return { line: i, chars: Math.min(SCRIPT[i].text.length, remaining * CHARS_PER_TICK), done: false }
    remaining -= ticks
  }
  return { line: SCRIPT.length, chars: 0, done: true }
}

/** EvalForge in a terminal: a suite runs, graders pass, gates decide. */
export function EvalRun() {
  // Server HTML and first paint show the finished run (nothing hidden); the
  // replay starts only while the panel is on screen and motion is allowed.
  const [tick, setTick] = useState(TOTAL)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setInterval> | undefined
    let n = 0
    let visible = false
    const start = () => {
      if (timer || !visible || document.hidden) return
      timer = setInterval(() => {
        n = n >= TOTAL + END_PAUSE ? 0 : n + 1
        setTick(Math.min(n, TOTAL))
      }, TICK_MS)
    }
    const stop = () => {
      clearInterval(timer)
      timer = undefined
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    observer.observe(element)
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const { line: current, chars, done } = frame(tick)

  return (
    <div ref={root} className={cn(plexMono.variable, 'overflow-hidden rounded-card border border-line bg-bg')}>
      <div className="flex items-center gap-3 border-b border-line px-3.5 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        <span className="truncate text-[0.72rem] text-fg-3">evalforge · CI</span>
        <span className={cn('ml-auto shrink-0 text-[0.72rem] font-medium', done ? 'text-good' : 'text-warn')}>
          {done ? '● passed' : '● running'}
        </span>
      </div>
      <div
        role="img"
        aria-label="Illustrative replay of EvalForge's example suite: two tasks are run and graded on tool use, answer content and groundedness, then four CI gates pass and the merge is allowed."
        className="h-[17.5rem] overflow-hidden px-3.5 py-3 font-mono text-[0.6rem] leading-[1.65] sm:text-[0.7rem]"
      >
        {SCRIPT.map((line, i) => {
          if (i > current) return null
          const text = i < current ? line.text : line.text.slice(0, chars)
          return (
            <div key={line.text} className={cn('whitespace-pre', COLOR[line.kind], line.kind === 'head' && 'mt-1')}>
              {line.kind === 'cmd' ? <span className="mr-2 text-fg-3">$</span> : null}
              {line.kind === 'grade' || line.kind === 'gate' ? '  ' : null}
              {text}
              {i === current && !done ? <span className="caret" aria-hidden="true" /> : null}
            </div>
          )
        })}
      </div>
      <p className="border-t border-line px-3.5 py-2 text-[0.72rem] text-fg-3">Illustrative replay of the repo’s example suite</p>
    </div>
  )
}
