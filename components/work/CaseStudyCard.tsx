import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { CaseStudy } from '@/content/types'
import { cn } from '@/lib/site'

/** Card for a case study. `featured` spans the grid and previews the architecture. */
export function CaseStudyCard({ study, featured = false, index }: { study: CaseStudy; featured?: boolean; index: number }) {
  const href = `/work/${study.slug}`
  const titleId = `case-${study.slug}-title`
  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        'card group relative flex flex-col overflow-hidden rounded-3xl transition-colors duration-300 hover:border-border-strong',
        featured && 'lg:grid lg:grid-cols-12',
      )}
    >
      <div className={cn('flex flex-1 flex-col p-6 sm:p-8', featured && 'lg:col-span-7 lg:p-10')}>
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow">
            <span className="text-accent">{String(index + 1).padStart(2, '0')}</span> · {study.kicker}
          </p>
          {featured ? <span className="eyebrow hidden sm:block">Featured</span> : null}
        </div>
        <h3 id={titleId} className={cn('font-display mt-4 text-text', featured ? 'text-4xl sm:text-5xl' : 'text-3xl')}>
          {/* The stretched link makes the whole card clickable. */}
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {study.title}
          </Link>
        </h3>
        <p className={cn('mt-3 leading-relaxed text-text-secondary', featured ? 'max-w-xl text-base sm:text-lg' : 'text-[0.95rem]')}>
          {study.oneLiner}
        </p>

        <dl className={cn('mt-6 grid gap-4', featured ? 'grid-cols-3 sm:gap-6' : 'grid-cols-3')}>
          {study.metrics.map((metric) => (
            <div key={metric.label} className="border-t hairline pt-3">
              <dt className="sr-only">{metric.label}</dt>
              <dd>
                <span className={cn('font-display block text-text', featured ? 'text-3xl' : 'text-2xl')}>{metric.value}</span>
                <span className="mt-1 line-clamp-3 block text-[0.72rem] leading-snug text-text-tertiary" aria-hidden="true">
                  {metric.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-4 pt-8">
          <p className="min-w-0 truncate font-mono text-[0.7rem] text-text-tertiary">{study.stack.slice(0, featured ? 6 : 4).join(' · ')}</p>
          <span className="flex shrink-0 items-center gap-1.5 text-sm text-text transition-colors group-hover:text-accent">
            Read case study
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </div>

      {featured ? (
        <div
          aria-hidden="true"
          className="relative hidden border-l hairline bg-bg-elevated/40 p-8 lg:col-span-5 lg:block lg:p-10"
        >
          <p className="eyebrow mb-5">Architecture</p>
          <ol className="relative space-y-3">
            <span className="absolute bottom-3 left-[0.4rem] top-3 w-px bg-border-strong" />
            {study.architecture.diagram.stages.map((stage) => (
              <li key={stage.label} className="relative flex items-start gap-4">
                <span
                  className={cn(
                    'relative z-10 mt-1 size-[0.85rem] shrink-0 rounded-full border-2 bg-bg-card',
                    stage.nodes.some((node) => node.kind === 'gate') ? 'border-accent' : 'border-border-strong',
                  )}
                />
                <span>
                  <span className="block font-mono text-[0.68rem] uppercase tracking-wider text-text-tertiary">{stage.label}</span>
                  <span className="block text-sm text-text">{stage.nodes.map((node) => node.label).join(' · ')}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </article>
  )
}
