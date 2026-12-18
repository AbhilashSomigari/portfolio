'use client'

import { useState } from 'react'
import type { Diagram } from '@/content/types'
import { cn } from '@/lib/site'

/** Architecture as stacked cards: one card per stage, its components as chips. */
export function StackDiagram({ diagram, figure }: { diagram: Diagram; figure: number }) {
  const [selected, setSelected] = useState('0-0')
  const [s, i] = selected.split('-').map(Number)
  const node = diagram.stages[s]?.nodes[i]

  return (
    <figure className="rounded-p-lg border border-p-line bg-p-surface p-3 sm:p-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_17rem]">
        <ol className="space-y-2">
          {diagram.stages.map((stage, si) => (
            <li
              key={stage.label}
              className={cn(
                'flex flex-col gap-2 rounded-p border bg-p-bg p-3 transition-colors sm:flex-row sm:items-center',
                si === s ? 'border-p-accent/50' : 'border-p-line',
              )}
              style={{ marginInline: `${Math.abs(si - (diagram.stages.length - 1) / 2) * 0.35}rem` }}
            >
              <span className="flex w-28 shrink-0 items-center gap-2 font-p-mono text-[0.66rem] text-p-text-3">
                <span className="grid size-5 place-items-center rounded-full bg-p-surface-2 text-[0.6rem] text-p-text-2">{si + 1}</span>
                {stage.label}
              </span>
              <span className="flex flex-wrap gap-1.5">
                {stage.nodes.map((n, ni) => {
                  const active = si === s && ni === i
                  return (
                    <button
                      key={n.label}
                      type="button"
                      onClick={() => setSelected(`${si}-${ni}`)}
                      aria-pressed={active}
                      className={cn(
                        'rounded-full border px-3 py-1 text-[0.8rem] transition-colors',
                        active ? 'border-p-accent bg-p-accent text-p-accent-ink' : 'border-p-line bg-p-surface text-p-text hover:border-p-line-strong',
                      )}
                    >
                      {n.label}
                    </button>
                  )
                })}
              </span>
            </li>
          ))}
        </ol>
        <div className="rounded-p bg-p-surface-2 p-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
          {node ? (
            <>
              <p className="font-p-mono text-[0.66rem] text-p-text-3">
                Stage {s + 1} · {diagram.stages[s].label}
              </p>
              <p className="mt-2 text-lg font-semibold tracking-[-0.02em] text-p-text">{node.label}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-p-text-2">{node.detail}</p>
            </>
          ) : null}
        </div>
      </div>
      <figcaption className="mt-3 px-1 font-p-mono text-[0.68rem] text-p-text-3">
        Fig. {figure} · {diagram.caption} Select a component for detail.
      </figcaption>
    </figure>
  )
}
