'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { PROJECT_TAGS, type Metric, type ProjectTag } from '@/content/types'
import { cn } from '@/lib/site'

export interface WorkEntry {
  key: string
  title: string
  summary: string
  kicker: string
  tags: ProjectTag[]
  stack: string[]
  metric?: Metric
  href: string
  caseStudy: boolean
}

/** Filterable project index. Filtering is progressive: all rows render on the server. */
export function WorkIndex({ entries }: { entries: WorkEntry[] }) {
  const [filter, setFilter] = useState<ProjectTag | 'All'>('All')
  const tags = PROJECT_TAGS.filter((tag) => entries.some((entry) => entry.tags.includes(tag)))
  const visible = filter === 'All' ? entries : entries.filter((entry) => entry.tags.includes(filter))

  return (
    <div className="mt-12">
      <div role="group" aria-label="Filter by area" className="flex flex-wrap gap-2">
        {(['All', ...tags] as const).map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setFilter(tag)}
            aria-pressed={filter === tag}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
              filter === tag
                ? 'border-text bg-text text-bg'
                : 'border-border text-text-secondary hover:border-border-strong hover:text-text',
            )}
          >
            {tag}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {visible.length} projects shown
      </p>

      <ul className="mt-8 border-t hairline">
        {visible.map((entry) => {
          const Arrow = entry.caseStudy ? ArrowRight : ArrowUpRight
          const content = (
            <>
              <span className="min-w-0">
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-display text-2xl text-text sm:text-3xl">{entry.title}</span>
                  {entry.caseStudy ? (
                    <span className="rounded-full border border-accent-line bg-accent-soft px-2 py-px font-mono text-[0.62rem] uppercase tracking-wider text-accent">
                      Case study
                    </span>
                  ) : null}
                </span>
                <span className="mt-1.5 block max-w-2xl text-sm leading-relaxed text-text-secondary">{entry.summary}</span>
                <span className="mt-2 block font-mono text-[0.68rem] text-text-tertiary">{entry.stack.join(' · ')}</span>
              </span>
              <span className="hidden text-right md:block">
                {entry.metric ? (
                  <>
                    <span className="font-display block text-2xl text-text">{entry.metric.value}</span>
                    <span className="mt-1 block max-w-[14rem] text-xs leading-snug text-text-tertiary">{entry.metric.label}</span>
                  </>
                ) : null}
              </span>
              <Arrow className="size-5 shrink-0 self-center text-text-tertiary transition-all group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
            </>
          )
          const className =
            'group grid grid-cols-[1fr_auto] items-start gap-6 border-b hairline py-7 transition-colors hover:bg-bg-card/60 md:grid-cols-[1fr_15rem_auto] md:px-2'
          return (
            <li key={entry.key}>
              {entry.caseStudy ? (
                <Link href={entry.href} className={className}>
                  {content}
                </Link>
              ) : (
                <a href={entry.href} target="_blank" rel="noopener noreferrer" className={className}>
                  {content}
                  <span className="sr-only"> (GitHub, opens in a new tab)</span>
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
