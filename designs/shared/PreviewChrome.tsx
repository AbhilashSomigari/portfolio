'use client'

import { ChevronLeft, ChevronRight, LayoutGrid, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { DIRECTIONS } from './data'

/** Floating switcher so the four directions can be compared quickly. */
export function PreviewSwitcher({ current }: { current: (typeof DIRECTIONS)[number]['key'] }) {
  const index = DIRECTIONS.findIndex((direction) => direction.key === current)
  const prev = DIRECTIONS[(index + DIRECTIONS.length - 1) % DIRECTIONS.length]
  const next = DIRECTIONS[(index + 1) % DIRECTIONS.length]
  return (
    <nav
      aria-label="Design previews"
      className="fixed bottom-4 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-1 rounded-full border border-p-line-strong bg-p-surface/95 p-1 font-p-mono text-[0.72rem] text-p-text-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur"
    >
      <a href={`/${prev.key}`} className="grid size-8 place-items-center rounded-full hover:bg-p-surface-2 hover:text-p-text" aria-label={`Previous: ${prev.name}`}>
        <ChevronLeft className="size-4" aria-hidden="true" />
      </a>
      <span className="px-2 whitespace-nowrap">
        <span className="text-p-text">{current.toUpperCase()}</span>
        <span className="hidden sm:inline"> · {DIRECTIONS[index].name}</span>
        <span className="text-p-text-3"> · {index + 1}/{DIRECTIONS.length}</span>
      </span>
      <a href={`/${next.key}`} className="grid size-8 place-items-center rounded-full hover:bg-p-surface-2 hover:text-p-text" aria-label={`Next: ${next.name}`}>
        <ChevronRight className="size-4" aria-hidden="true" />
      </a>
      <a href="/preview" className="grid size-8 place-items-center rounded-full hover:bg-p-surface-2 hover:text-p-text" aria-label="All design previews">
        <LayoutGrid className="size-3.5" aria-hidden="true" />
      </a>
    </nav>
  )
}

/** Light/dark switch for directions that have both (scoped to the preview root). */
export function ModeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false)
  return (
    <button
      type="button"
      aria-label="Toggle colour theme"
      aria-pressed={dark}
      onClick={(event) => {
        const root = (event.currentTarget as HTMLElement).closest('.p-root')
        const nextDark = !dark
        root?.setAttribute('data-mode', nextDark ? 'dark' : 'light')
        setDark(nextDark)
      }}
      className={className ?? 'grid size-9 place-items-center rounded-p text-p-text-2 hover:text-p-text'}
    >
      {dark ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
    </button>
  )
}
