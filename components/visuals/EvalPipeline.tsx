'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/site'
import { plexMono } from '@/lib/fonts'

// EvalForge from the inside, following docs/ARCHITECTURE.md: a suite is
// loaded, the runner fans tasks out into trials, adapters call the agent,
// graders score every trial, the run is summarised and saved, and the gates
// decide the exit code. Names and gate expressions are the README's own
// example suite (checkout-agent, task refund-order). It shows pass/fail marks
// only, never measured values.
interface Stage {
  name: string
  /** What the stage does in a passing run. */
  detail: string
  /** What changes in the regression run, where it differs. */
  fail?: string
}

const STAGES: Stage[] = [
  {
    name: 'Suite',
    detail: 'checkout-agent.yaml · 3 trials per task',
  },
  { name: 'EvalRunner', detail: 'refund-order × 3 trials · concurrency 8' },
  {
    name: 'Adapter ⇄ agent',
    detail: 'lookup_order → issue_refund',
    fail: 'trial 3 skips lookup_order',
  },
  {
    name: 'Graders',
    detail: '✓ tool_correctness ✓ hallucination_guard',
    fail: '✗ tool_correctness ✓ hallucination_guard',
  },
  {
    name: 'RunSummary → EvalRun',
    detail: 'saved to runs/*.json before gating',
  },
  {
    name: 'Gates vs baseline',
    detail: '✓ task_success ≥ 0.90 ✓ drop ≤ 0.03',
    fail: '✗ task_success dropped > 0.03',
  },
  { name: 'Exit code', detail: '0 · merge allowed', fail: '2 · merge blocked' },
]

const STEP_MS = 850
const HOLD_STEPS = 4 // steps to hold the verdict before the next run
const FIRST_FAIL = 2 // the regression run diverges at the adapter

type Status = 'idle' | 'active' | 'done' | 'failed'

function statusOf(index: number, step: number, failing: boolean): Status {
  if (index > step) return 'idle'
  const failed = failing && STAGES[index].fail !== undefined && index >= FIRST_FAIL
  if (index === step) return failed ? 'failed' : 'active'
  return failed ? 'failed' : 'done'
}

/** EvalForge's pipeline, alternating a passing run and a regression that is blocked. */
export function EvalPipeline() {
  // Server HTML and first paint show the finished passing run. The loop runs
  // only while the panel is on screen, the tab is visible and motion is allowed.
  const last = STAGES.length - 1
  const [state, setState] = useState({ run: 0, step: last + HOLD_STEPS })
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setInterval> | undefined
    let visible = false
    let run = 0
    let step = last + HOLD_STEPS
    const start = () => {
      if (timer || !visible || document.hidden) return
      timer = setInterval(() => {
        if (step >= last + HOLD_STEPS) {
          run = (run + 1) % 2
          step = 0
        } else step += 1
        setState({ run, step })
      }, STEP_MS)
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
  }, [last])

  const failing = state.run === 1
  const step = Math.min(state.step, last)
  const finished = state.step >= last
  const status = !finished ? '● running' : failing ? '● blocked' : '● passed'

  return (
    <div ref={root} className={cn(plexMono.variable, 'overflow-hidden rounded-card border border-line bg-bg')}>
      <div className="flex items-center gap-3 border-b border-line px-3.5 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        <span className="truncate text-[0.75rem] text-fg-3">evalforge · inside a run · {failing ? 'regression' : 'clean change'}</span>
        <span className={cn('ml-auto shrink-0 text-[0.75rem] font-medium', !finished ? 'text-warn' : failing ? 'text-bad' : 'text-good')}>
          {status}
        </span>
      </div>

      <div
        role="img"
        aria-label="Illustrative view of EvalForge's internals: a suite file is loaded, the runner fans each task out into trials, an adapter calls the agent, graders score each trial, the run is summarised and saved, and the gates compare it with a baseline. A clean change exits 0 and the merge is allowed; a regression, where the agent skips a required tool call, fails the tool-correctness grader, trips the regression gate and exits 2, blocking the merge."
        className="relative px-3.5 py-3"
      >
        {STAGES.map((stage, index) => {
          const s = statusOf(index, step, failing)
          const text = failing && stage.fail && index >= FIRST_FAIL ? stage.fail : stage.detail
          return (
            <div key={stage.name} className="relative flex gap-3 pb-2 last:pb-0">
              {index < last ? (
                <span
                  className={cn(
                    'absolute left-[0.4375rem] top-4 h-[calc(100%-0.5rem)] w-px',
                    s === 'idle' ? 'bg-line' : s === 'failed' ? 'bg-bad/60' : 'bg-accent/60',
                  )}
                  aria-hidden="true"
                />
              ) : null}
              <span
                className={cn(
                  'relative mt-1 size-3.5 shrink-0 rounded-full border-2 transition-colors duration-300',
                  s === 'idle' && 'border-line-strong bg-bg',
                  s === 'active' && 'border-accent bg-accent shadow-[0_0_0_4px_var(--accent-soft)]',
                  s === 'done' && 'border-good bg-good',
                  s === 'failed' && 'border-bad bg-bad',
                )}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className={cn('block text-[0.8rem] font-semibold leading-5', s === 'idle' ? 'text-fg-3' : 'text-fg')}>
                  {stage.name}
                </span>
                <span
                  className={cn(
                    'block truncate font-mono text-[0.64rem] leading-[1.15rem] sm:text-[0.72rem]',
                    s === 'idle' ? 'text-fg-3' : s === 'failed' ? 'text-bad' : index === last ? 'text-good' : 'text-fg-2',
                  )}
                >
                  {index === last ? `exit ${text}` : text}
                </span>
              </span>
            </div>
          )
        })}
      </div>
      <p className="border-t border-line px-3.5 py-2 text-[0.75rem] text-fg-3">
        Illustrative · from docs/ARCHITECTURE.md and the README
      </p>
    </div>
  )
}
