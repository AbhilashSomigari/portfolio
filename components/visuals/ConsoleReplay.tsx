'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/site'
import { plexMono } from '@/lib/fonts'
import type { ConsoleLine, ConsoleTone } from '@/content/types'

const COLOR: Record<ConsoleTone, string> = {
  fg: 'text-fg',
  dim: 'text-fg-3',
  mid: 'text-fg-2',
  good: 'text-good',
  warn: 'text-warn',
  accent: 'text-accent font-medium',
}

const CHARS_PER_TICK = 6
const TICK_MS = 44
const LINE_PAUSE = 5 // ticks after each line
const END_PAUSE = 80 // ticks a finished run stays on screen
const LABEL = 12 // characters in the label column of every line

export interface ConsoleRun {
  title: string
  doneLabel: string
  script: ConsoleLine[]
}

const ticksFor = (line: ConsoleLine) => Math.ceil(line.text.length / CHARS_PER_TICK) + LINE_PAUSE
const totalFor = (run: ConsoleRun) => run.script.reduce((sum, line) => sum + ticksFor(line), 0)

/**
 * Replays short console scripts one after another, line by line. The server
 * HTML and first paint show the first run finished (nothing is hidden); the
 * replay runs only while the panel is on screen, the tab is visible and motion
 * is allowed. Every row has a fixed height and the body fits the longest run,
 * so neither the monospace font arriving late nor a new run shifts the layout.
 */
export function ConsoleReplay({
  runs,
  label,
  footer,
}: {
  runs: ConsoleRun[]
  /** What the replays show, for screen readers (the panel is one image). */
  label: string
  /** Footer for the run on screen. */
  footer: (index: number) => ReactNode
}) {
  const [state, setState] = useState({ run: 0, tick: totalFor(runs[0]) })
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setInterval> | undefined
    // Hold the first finished run (it is what the page loaded with), then move on.
    let run = 0
    let n = totalFor(runs[0])
    let visible = false
    const start = () => {
      if (timer || !visible || document.hidden) return
      timer = setInterval(() => {
        if (n >= totalFor(runs[run]) + END_PAUSE) {
          run = (run + 1) % runs.length
          n = 0
        } else n += 1
        setState({ run, tick: Math.min(n, totalFor(runs[run])) })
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
  }, [runs])

  const { script, title, doneLabel } = runs[state.run]
  // Where the replay is: the line being typed and how much of it shows.
  let current = script.length
  let chars = 0
  let remaining = state.tick
  for (let i = 0; i < script.length; i++) {
    const ticks = ticksFor(script[i])
    if (remaining < ticks) {
      current = i
      chars = Math.min(script[i].text.length, remaining * CHARS_PER_TICK)
      break
    }
    remaining -= ticks
  }
  const done = current >= script.length
  const rows = Math.max(...runs.map((run) => run.script.length))
  const gaps = Math.max(...runs.map((run) => run.script.filter((line) => line.gap).length))

  return (
    <div ref={root} className={cn(plexMono.variable, 'overflow-hidden rounded-card border border-line bg-bg')}>
      <div className="flex items-center gap-3 border-b border-line px-3.5 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          {runs.map((run, i) => (
            <span
              key={run.title}
              className={cn('size-2.5 rounded-full transition-colors', i === state.run ? 'bg-accent' : 'bg-line-strong')}
            />
          ))}
        </span>
        <span className="truncate text-[0.75rem] text-fg-3">{title}</span>
        <span className={cn('ml-auto shrink-0 text-[0.75rem] font-medium', done ? 'text-good' : 'text-warn')}>
          {done ? `● ${doneLabel}` : '● running'}
        </span>
      </div>
      <div
        role="img"
        aria-label={label}
        className="overflow-hidden px-3.5 py-3 font-mono text-[0.68rem] sm:text-[0.74rem]"
        style={{ height: `calc(${rows} * 1.6rem + ${gaps} * 0.5rem + 1.5rem)` }}
      >
        {script.map((line, i) => {
          if (i > current) return null
          const text = i < current ? line.text : line.text.slice(0, chars)
          return (
            <div
              key={line.text}
              className={cn('h-[1.6rem] truncate whitespace-pre leading-[1.6rem]', COLOR[line.tone], line.gap && 'mt-2')}
            >
              {/* The first 12 characters are the label column; a fixed width keeps it aligned
                  even where a glyph (→, ✓) falls back to a wider font. */}
              <span className="inline-block w-[12ch]">{text.slice(0, LABEL)}</span>
              {text.slice(LABEL)}
              {i === current && !done ? <span className="caret" aria-hidden="true" /> : null}
            </div>
          )
        })}
      </div>
      <div className="border-t border-line px-3.5 py-2 text-[0.75rem] text-fg-3">{footer(state.run)}</div>
    </div>
  )
}
