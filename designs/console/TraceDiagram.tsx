'use client'

import { useState } from 'react'
import type { Diagram } from '@/content/types'
import { cn } from '@/lib/site'

/** Architecture drawn as a trace: one span per stage, parallel nodes as sibling spans.
 *  Offsets show order only; widths are not measured durations. */
export function TraceDiagram({ diagram, figure }: { diagram: Diagram; figure: number }) {
  const [selected, setSelected] = useState('0-0')
  const stages = diagram.stages.length
  const slot = 100 / stages

  const rows = diagram.stages.flatMap((stage, s) =>
    stage.nodes.map((node, i) => ({
      key: `${s}-${i}`,
      stage: stage.label,
      node,
      depth: stage.nodes.length > 1 ? 1 : 0,
      left: s * slot,
      width: stage.nodes.length > 1 ? slot * (0.55 + ((i * 37) % 40) / 100) : slot * 0.92,
      first: i === 0,
    })),
  )
  const current = rows.find((row) => row.key === selected) ?? rows[0]

  return (
    <figure className="overflow-hidden rounded-p-lg border border-p-line bg-p-surface">
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-p-line px-4 py-2.5 font-p-mono text-[0.7rem] text-p-text-3">
        <span>trace · {diagram.stages.length} stages · {rows.length} spans</span>
        <span>order only, not timing</span>
      </div>
      <ol className="py-2">
        {rows.map((row) => {
          const active = row.key === selected
          return (
            <li key={row.key}>
              <button
                type="button"
                onClick={() => setSelected(row.key)}
                aria-pressed={active}
                className={cn(
                  'grid w-full grid-cols-1 items-center gap-x-3 gap-y-1 px-4 py-1.5 text-left transition-colors sm:grid-cols-[15rem_1fr]',
                  active ? 'bg-p-accent-soft' : 'hover:bg-p-surface-2',
                )}
              >
                <span className="min-w-0" style={{ paddingLeft: `${row.depth * 0.9}rem` }}>
                  {row.first ? (
                    <span className="block font-p-mono text-[0.6rem] uppercase tracking-wider text-p-text-3">{row.stage}</span>
                  ) : null}
                  <span className={cn('block truncate text-[0.82rem]', active ? 'text-p-text' : 'text-p-text-2')}>
                    {row.depth ? <span className="mr-1 text-p-text-3">└</span> : null}
                    {row.node.label}
                  </span>
                </span>
                <span className="relative h-3">
                  <span className="absolute inset-y-[5px] left-0 right-0 bg-p-line" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-y-0 rounded-[2px]',
                      row.node.kind === 'gate' ? 'bg-p-warn' : row.node.kind === 'model' ? 'bg-p-accent' : row.node.kind === 'store' ? 'bg-p-good' : 'bg-p-text-3',
                      active ? 'opacity-100' : 'opacity-70',
                    )}
                    style={{ left: `${row.left}%`, width: `${row.width}%` }}
                  />
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="min-h-[5.5rem] border-t border-p-line px-4 py-4" aria-live="polite">
        <p className="font-p-mono text-[0.68rem] text-p-text-3">span · {current.stage.toLowerCase()}</p>
        <p className="mt-1 font-medium text-p-text">{current.node.label}</p>
        <p className="mt-1 text-sm leading-relaxed text-p-text-2">{current.node.detail}</p>
      </div>
      <figcaption className="border-t border-p-line px-4 py-3 font-p-mono text-[0.7rem] text-p-text-3">
        Fig. {figure} · {diagram.caption} Select a span for detail.
      </figcaption>
    </figure>
  )
}
