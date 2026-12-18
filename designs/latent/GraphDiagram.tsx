'use client'

import { useState } from 'react'
import type { Diagram } from '@/content/types'
import { cn } from '@/lib/site'

type Node = Diagram['stages'][number]['nodes'][number]

interface Placed {
  key: string
  node: Node
  stage: number
  x: number
  y: number
}

function layout(diagram: Diagram, vertical: boolean) {
  const placed: Placed[] = []
  if (vertical) {
    // One row per node; a stage with several nodes branches out to the right.
    let y = 34
    diagram.stages.forEach((stage, s) => {
      const branch = stage.nodes.length > 1
      stage.nodes.forEach((node, i) => {
        placed.push({ key: `${s}-${i}`, node, stage: s, x: branch ? 76 : 36, y: y + i * 46 })
      })
      y += (stage.nodes.length - 1) * 46 + 78
    })
    return { placed, width: 340, height: y - 78 + 40 }
  }
  const colW = 124
  const rowGap = 64
  const maxNodes = Math.max(...diagram.stages.map((stage) => stage.nodes.length))
  const span = (maxNodes - 1) * rowGap
  diagram.stages.forEach((stage, s) => {
    const n = stage.nodes.length
    stage.nodes.forEach((node, i) => {
      const offset = n === 1 ? 0 : (i / (n - 1) - 0.5) * (n - 1) * rowGap
      placed.push({ key: `${s}-${i}`, node, stage: s, x: 64 + s * colW, y: 52 + span / 2 + offset })
    })
  })
  return { placed, width: 128 + (diagram.stages.length - 1) * colW, height: span + 112 }
}

function wrap(label: string, max = 16): string[] {
  const words = label.split(' ')
  const lines: string[] = ['']
  for (const word of words) {
    const current = lines[lines.length - 1]
    if ((current + ' ' + word).trim().length > max && current) lines.push(word)
    else lines[lines.length - 1] = (current + ' ' + word).trim()
  }
  return lines.slice(0, 2)
}

function Shape({ kind, active }: { kind: Node['kind']; active: boolean }) {
  const fill = active ? 'var(--p-accent)' : 'var(--p-surface)'
  const stroke = active ? 'var(--p-accent)' : 'var(--p-line-strong)'
  if (kind === 'gate') return <rect x={-8} y={-8} width={16} height={16} transform="rotate(45)" fill={fill} stroke={stroke} strokeWidth={1.5} />
  if (kind === 'store') return <rect x={-7.5} y={-7.5} width={15} height={15} rx={2} fill={fill} stroke={stroke} strokeWidth={1.5} />
  if (kind === 'model')
    return (
      <>
        <circle r={11} fill="none" stroke={stroke} strokeWidth={1} />
        <circle r={7} fill={fill} stroke={stroke} strokeWidth={1.5} />
      </>
    )
  return <circle r={8} fill={fill} stroke={stroke} strokeWidth={1.5} />
}

function Graph({
  diagram,
  vertical,
  selected,
  onSelect,
}: {
  diagram: Diagram
  vertical: boolean
  selected: string
  onSelect: (key: string) => void
}) {
  const { placed, width, height } = layout(diagram, vertical)
  const edges: { from: Placed; to: Placed }[] = []
  for (let s = 0; s < diagram.stages.length - 1; s++) {
    const a = placed.filter((p) => p.stage === s)
    const b = placed.filter((p) => p.stage === s + 1)
    for (const from of a) for (const to of b) edges.push({ from, to })
  }
  const selectedStage = placed.find((p) => p.key === selected)?.stage ?? -1

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="group" aria-label={diagram.caption}>
      {/* stage labels */}
      {diagram.stages.map((stage, s) => {
        const first = placed.find((p) => p.stage === s)!
        return vertical ? (
          <text key={stage.label} x={first.x + 20} y={first.y - 13} className="fill-p-text-3 font-p-mono text-[9.5px] uppercase tracking-wider">
            {stage.label}
          </text>
        ) : (
          <text key={stage.label} x={first.x} y={18} textAnchor="middle" className="fill-p-text-3 font-p-mono text-[9.5px] uppercase tracking-wider">
            {stage.label}
          </text>
        )
      })}
      {edges.map(({ from, to }) => {
        const d = vertical
          ? to.x > from.x
            ? `M${from.x},${from.y} C${from.x},${to.y} ${from.x},${to.y} ${to.x},${to.y}` // trunk → branch: down, then right
            : to.x < from.x
              ? `M${from.x},${from.y} C${to.x},${from.y} ${to.x},${from.y} ${to.x},${to.y}` // branch → trunk: left, then down
              : `M${from.x},${from.y} L${to.x},${to.y}`
          : `M${from.x},${from.y} C${(from.x + to.x) / 2},${from.y} ${(from.x + to.x) / 2},${to.y} ${to.x},${to.y}`
        const lit = from.stage === selectedStage || to.stage === selectedStage
        return (
          <g key={`${from.key}>${to.key}`}>
            <path d={d} fill="none" stroke="var(--p-line-strong)" strokeWidth={1} />
            <path d={d} fill="none" stroke="var(--p-accent)" strokeWidth={1.2} className="p-flow" opacity={lit ? 0.95 : 0.35} />
          </g>
        )
      })}
      {placed.map((p) => {
        const active = p.key === selected
        const lines = wrap(p.node.label, vertical ? 30 : 16)
        return (
          <g
            key={p.key}
            transform={`translate(${p.x},${p.y})`}
            role="button"
            tabIndex={0}
            aria-pressed={active}
            onClick={() => onSelect(p.key)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelect(p.key)
              }
            }}
            className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-p-accent"
          >
            <circle r={22} fill="transparent" />
            <Shape kind={p.node.kind} active={active} />
            <text textAnchor={vertical ? 'start' : 'middle'} className={cn('font-p-body text-[12px]', active ? 'fill-p-text' : 'fill-p-text-2')}>
              {lines.map((line, i) => (
                <tspan key={line} x={vertical ? 20 : 0} y={vertical ? 5 + i * 14 : 27 + i * 13}>
                  {i < lines.length - 1 ? `${line} ` : line}
                </tspan>
              ))}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Architecture as a node graph with data flowing along its edges. */
export function GraphDiagram({ diagram, figure }: { diagram: Diagram; figure: number }) {
  const [selected, setSelected] = useState('0-0')
  const node = (() => {
    const [s, i] = selected.split('-').map(Number)
    return diagram.stages[s]?.nodes[i]
  })()

  return (
    <figure className="overflow-hidden rounded-p-lg border border-p-line bg-p-surface">
      <div className="hidden px-4 pt-4 md:block">
        <Graph diagram={diagram} vertical={false} selected={selected} onSelect={setSelected} />
      </div>
      <div className="px-2 pt-4 md:hidden">
        <Graph diagram={diagram} vertical selected={selected} onSelect={setSelected} />
      </div>
      <div className="min-h-[5.5rem] border-t border-p-line px-5 py-4" aria-live="polite">
        {node ? (
          <>
            <p className="font-p-display text-base font-medium text-p-text">{node.label}</p>
            <p className="mt-1 text-sm leading-relaxed text-p-text-2">{node.detail}</p>
          </>
        ) : null}
      </div>
      <figcaption className="border-t border-p-line px-5 py-3 font-p-mono text-[0.7rem] text-p-text-3">
        Fig. {figure} · {diagram.caption} Select a node for detail.
      </figcaption>
    </figure>
  )
}
