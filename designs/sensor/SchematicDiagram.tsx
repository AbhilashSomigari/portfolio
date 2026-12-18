'use client'

import { Fragment, useState } from 'react'
import type { Diagram } from '@/content/types'
import { cn } from '@/lib/site'

const KIND_LABEL: Record<string, string> = { model: 'MODEL', store: 'STORE', gate: 'GATE', io: 'I/O' }

/** Architecture as a signal-flow schematic: blocks with ports, stages joined by wires,
 *  parallel blocks sharing a bus. */
export function SchematicDiagram({ diagram, figure }: { diagram: Diagram; figure: number }) {
  const [selected, setSelected] = useState('0-0')
  const [s, i] = selected.split('-').map(Number)
  const node = diagram.stages[s]?.nodes[i]

  return (
    <figure className="overflow-hidden rounded-p-lg border border-p-line-strong bg-p-surface">
      <div className="bg-[linear-gradient(var(--p-line)_1px,transparent_1px),linear-gradient(90deg,var(--p-line)_1px,transparent_1px)] bg-[size:24px_24px] p-4 sm:p-6">
        <ol className="flex flex-col items-stretch md:flex-row md:items-center">
          {diagram.stages.map((stage, si) => (
            <Fragment key={stage.label}>
              {si > 0 ? (
                <li aria-hidden="true" className="flex items-center justify-center md:w-5 md:shrink-0">
                  <span className="h-5 w-px bg-p-text-3 md:h-px md:w-full" />
                </li>
              ) : null}
              <li className="min-w-0 md:flex-1">
                <p className="mb-1.5 text-center font-p-mono text-[0.58rem] uppercase tracking-[0.14em] text-p-text-3">
                  {si + 1}·{stage.label}
                </p>
                <div className={cn('flex flex-col gap-1.5', stage.nodes.length > 1 && 'border-x-2 border-p-text-3/70 px-1.5 py-1')}>
                  {stage.nodes.map((n, ni) => {
                    const key = `${si}-${ni}`
                    const active = key === selected
                    return (
                      <button
                        key={n.label}
                        type="button"
                        onClick={() => setSelected(key)}
                        aria-pressed={active}
                        className={cn(
                          'relative rounded-[3px] border px-2 py-1.5 text-left text-[0.74rem] leading-tight transition-colors',
                          active ? 'border-p-accent bg-p-accent text-p-accent-ink' : 'border-p-line-strong bg-p-surface text-p-text hover:border-p-accent',
                        )}
                      >
                        {n.kind ? (
                          <span className={cn('block font-p-mono text-[0.52rem] tracking-wider', active ? '' : 'text-p-text-3')}>
                            {KIND_LABEL[n.kind]}
                          </span>
                        ) : null}
                        {n.label}
                      </button>
                    )
                  })}
                </div>
              </li>
            </Fragment>
          ))}
        </ol>
      </div>
      <div className="min-h-[5.5rem] border-t border-p-line px-5 py-4" aria-live="polite">
        {node ? (
          <>
            <p className="font-p-mono text-[0.64rem] uppercase tracking-wider text-p-accent">
              block {s + 1}.{i + 1}
            </p>
            <p className="mt-1 font-p-display text-lg font-semibold text-p-text">{node.label}</p>
            <p className="mt-1 text-sm leading-relaxed text-p-text-2">{node.detail}</p>
          </>
        ) : null}
      </div>
      <figcaption className="border-t border-p-line px-5 py-3 font-p-mono text-[0.68rem] text-p-text-3">
        Fig. {figure} · {diagram.caption} Select a block for detail.
      </figcaption>
    </figure>
  )
}
