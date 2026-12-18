'use client'

import { useId, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { MotionScope } from '@/components/motion/MotionScope'
import { ArrowLeftRight, Cpu, Database, ShieldCheck, Box } from 'lucide-react'
import type { Diagram, DiagramStage } from '@/content/types'
import { cn } from '@/lib/site'

type Kind = DiagramStage['nodes'][number]['kind']

const KIND_ICON: Record<NonNullable<Kind> | 'default', typeof Box> = {
  gate: ShieldCheck,
  store: Database,
  model: Cpu,
  io: ArrowLeftRight,
  default: Box,
}

const KIND_LABEL: Record<NonNullable<Kind> | 'default', string> = {
  gate: 'Gate',
  store: 'Data store',
  model: 'Model / core',
  io: 'Input / output',
  default: 'Component',
}

/**
 * Interactive architecture diagram generated from content. Stages read top to
 * bottom; selecting a component reveals what it does inline, under its stage.
 * "Show all" expands every description for scanning or printing.
 */
export function ArchitectureDiagram({ diagram, figure }: { diagram: Diagram; figure: number }) {
  const baseId = useId()
  const [selected, setSelected] = useState('0-0')
  const [showAll, setShowAll] = useState(false)

  return (
    <MotionScope>
      <figure className="card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between gap-4 border-b hairline px-5 py-3">
          <p className="font-mono text-[0.7rem] text-text-tertiary">
            Fig. {figure} · select a component
          </p>
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            aria-pressed={showAll}
            className="rounded-full border border-border px-3 py-1 font-mono text-[0.68rem] text-text-secondary transition-colors hover:border-border-strong hover:text-text"
          >
            {showAll ? 'Collapse' : 'Show all'}
          </button>
        </div>

        <ol className="relative px-5 py-6 sm:px-6">
          <span aria-hidden="true" className="absolute bottom-10 left-[1.95rem] top-10 w-px bg-border-strong sm:left-[2.2rem]" />
          {diagram.stages.map((stage, stageIndex) => {
            const selectedNode = stage.nodes.findIndex((_, nodeIndex) => `${stageIndex}-${nodeIndex}` === selected)
            const hasGate = stage.nodes.some((node) => node.kind === 'gate')
            return (
              <li key={stage.label} className="relative pb-5 last:pb-0">
                <div className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative z-10 mt-2.5 grid size-[0.95rem] shrink-0 place-items-center rounded-full border-2 bg-bg-card',
                      hasGate ? 'border-accent' : 'border-border-strong',
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[0.65rem] uppercase tracking-wider text-text-tertiary">
                      {String(stageIndex + 1).padStart(2, '0')} · {stage.label}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {stage.nodes.map((node, nodeIndex) => {
                        const key = `${stageIndex}-${nodeIndex}`
                        const isSelected = key === selected
                        const Icon = KIND_ICON[node.kind ?? 'default']
                        return (
                          <button
                            key={node.label}
                            type="button"
                            onClick={() => setSelected(key)}
                            onFocus={() => setSelected(key)}
                            aria-expanded={showAll || isSelected}
                            aria-controls={`${baseId}-${key}`}
                            className={cn(
                              'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-left text-sm transition-colors duration-200',
                              isSelected
                                ? 'border-accent bg-accent-soft text-text'
                                : node.kind === 'gate'
                                  ? 'border-accent-line text-text hover:border-accent'
                                  : 'border-border text-text-secondary hover:border-border-strong hover:text-text',
                            )}
                          >
                            <Icon
                              className={cn('size-3.5 shrink-0', isSelected || node.kind === 'gate' ? 'text-accent' : 'text-text-tertiary')}
                              aria-hidden="true"
                            />
                            {node.label}
                            <span className="sr-only">, {KIND_LABEL[node.kind ?? 'default']}</span>
                          </button>
                        )
                      })}
                    </div>

                    {showAll ? (
                      <dl className="mt-3 space-y-2">
                        {stage.nodes.map((node, nodeIndex) => (
                          <div key={node.label} id={`${baseId}-${stageIndex}-${nodeIndex}`} className="text-sm leading-relaxed">
                            <dt className="inline text-text">{node.label}: </dt>
                            <dd className="inline text-text-secondary">{node.detail}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <AnimatePresence initial={false} mode="wait">
                        {selectedNode >= 0 ? (
                          <m.p
                            key={selected}
                            id={`${baseId}-${selected}`}
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="mt-3 max-w-[60ch] border-l-2 border-accent pl-3 text-sm leading-relaxed text-text-secondary"
                            aria-live="polite"
                          >
                            {stage.nodes[selectedNode].detail}
                          </m.p>
                        ) : null}
                      </AnimatePresence>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>

        <figcaption className="border-t hairline px-5 py-3 text-xs leading-relaxed text-text-tertiary">
          Fig. {figure}: {diagram.caption}
        </figcaption>
      </figure>
    </MotionScope>
  )
}
