'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/site'
import { mainProjects, person } from '../shared/data'
import { ContactLinks } from '../shared/ui'
import { EmbeddingField } from './EmbeddingField'

const HUE = ['bg-[var(--p-c1)]', 'bg-[var(--p-c2)]', 'bg-[var(--p-c3)]', 'bg-[var(--p-c4)]']

export function LatentHero({ base }: { base: string }) {
  const [focus, setFocus] = useState(0)
  const [forced, setForced] = useState<number | null>(null)
  const clusters = mainProjects.map((project) => ({
    label: project.title,
    caption: `${project.metric.value} ${project.metric.label.split(',')[0]}`.slice(0, 44),
    href: `${base}/work/${project.slug}`,
  }))

  return (
    <section aria-labelledby="hero-title" className="relative isolate min-h-[100svh] overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[46svh] lg:inset-0 lg:h-auto">
        <EmbeddingField clusters={clusters} forced={forced} onFocusChange={setFocus} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_70%,var(--p-bg))] lg:bg-[linear-gradient(90deg,var(--p-bg)_18%,transparent_62%)]" />
      </div>

      <div className="pointer-events-none mx-auto flex min-h-[100svh] max-w-6xl flex-col px-5 pb-16 pt-[44svh] sm:px-8 lg:justify-center lg:pb-24 lg:pt-28">
        <div className="pointer-events-auto max-w-2xl">
          <p className="font-p-mono text-xs text-p-text-2">
            <span className="text-p-accent">●</span> {person.role} <span className="text-p-text-3">·</span> {person.credential}
          </p>
          <h1 id="hero-title" className="mt-6 font-p-display text-[clamp(2.9rem,7.4vw,5.6rem)] font-medium leading-[0.95] tracking-[-0.045em] text-p-text lg:w-[48rem]">
            <span className="sm:whitespace-nowrap">{person.firstName}</span>
            <br />
            <span className="text-p-text-2">{person.lastName}</span>
          </h1>
          <p className="mt-7 max-w-xl text-xl leading-snug text-p-text text-balance sm:text-2xl">{person.headline}</p>
          <p className="mt-4 max-w-lg leading-relaxed text-p-text-2">{person.intro}</p>
          <ContactLinks
            className="mt-8 flex flex-wrap gap-2"
            itemClassName="inline-flex items-center gap-2 rounded-full border border-p-line-strong bg-p-bg/60 px-4 py-2 text-sm text-p-text backdrop-blur transition-colors hover:border-p-accent hover:text-p-accent [li:first-child>&]:border-p-accent [li:first-child>&]:bg-p-accent [li:first-child>&]:text-p-accent-ink [li:first-child>&]:hover:text-p-accent-ink"
          />
        </div>

        {/* Legend: the accessible twin of the canvas. Hover or focus drives it. */}
        <div className="pointer-events-auto mt-12 lg:absolute lg:bottom-10 lg:right-8 lg:mt-0 lg:w-80">
          <p className="font-p-mono text-[0.68rem] text-p-text-3">
            embedding space · 4 main projects <span>(illustrative)</span>
          </p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
            {mainProjects.map((project, i) => (
              <li key={project.slug}>
                <a
                  href={`${base}/work/${project.slug}`}
                  onPointerEnter={() => setForced(i)}
                  onPointerLeave={() => setForced(null)}
                  onFocus={() => setForced(i)}
                  onBlur={() => setForced(null)}
                  className={cn(
                    'group flex items-center gap-3 rounded-p border px-3 py-2 text-sm backdrop-blur transition-colors',
                    focus === i ? 'border-p-line-strong bg-p-surface/80 text-p-text' : 'border-transparent text-p-text-2 hover:text-p-text',
                  )}
                >
                  <span className={cn('size-2 shrink-0 rounded-full', HUE[i])} aria-hidden="true" />
                  <span className="flex-1">{project.title}</span>
                  <span className="font-p-mono text-xs text-p-text-3">{project.metric.value}</span>
                  <ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
