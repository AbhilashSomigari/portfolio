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
const END_PAUSE = 90 // ticks before the replay starts again

/**
 * Replays a short console script line by line. The server HTML and first paint
 * show the finished run (nothing is hidden); the replay runs only while the
 * panel is on screen, the tab is visible and motion is allowed. Every row has a
 * fixed height, so the monospace font arriving late cannot shift the layout.
 */
export function ConsoleReplay({
  title,
  script,
  label,
  doneLabel,
  footer,
  rows,
}: {
  title: string
  script: ConsoleLine[]
  /** What the replay shows, for screen readers (the panel is one image). */
  label: string
  doneLabel: string
  footer: ReactNode
  /** Body height in rows; defaults to the script length. */
  rows?: number
}) {
  const ticksFor = (line: ConsoleLine) => Math.ceil(line.text.length / CHARS_PER_TICK) + LINE_PAUSE
  const total = script.reduce((sum, line) => sum + ticksFor(line), 0)
  const [tick, setTick] = useState(total)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setInterval> | undefined
    // Hold the finished run first (it is what the page loaded with), then replay.
    let n = total
    let visible = false
    const start = () => {
      if (timer || !visible || document.hidden) return
      timer = setInterval(() => {
        n = n >= total + END_PAUSE ? 0 : n + 1
        setTick(Math.min(n, total))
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
  }, [total])

  // Where the replay is: the line being typed and how much of it shows.
  let current = script.length
  let chars = 0
  let remaining = tick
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
  const gaps = script.filter((line) => line.gap).length

  return (
    <div ref={root} className={cn(plexMono.variable, 'overflow-hidden rounded-card border border-line bg-bg')}>
      <div className="flex items-center gap-3 border-b border-line px-3.5 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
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
        style={{
          height: `calc(${rows ?? script.length} * 1.6rem + ${gaps} * 0.5rem + 1.5rem)`,
        }}
      >
        {script.map((line, i) => {
          if (i > current) return null
          const text = i < current ? line.text : line.text.slice(0, chars)
          return (
            <div
              key={line.text}
              className={cn('h-[1.6rem] truncate whitespace-pre leading-[1.6rem]', COLOR[line.tone], line.gap && 'mt-2')}
            >
              {text}
              {i === current && !done ? <span className="caret" aria-hidden="true" /> : null}
            </div>
          )
        })}
      </div>
      <div className="border-t border-line px-3.5 py-2 text-[0.75rem] text-fg-3">{footer}</div>
    </div>
  )
}
