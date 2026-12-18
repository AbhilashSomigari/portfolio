import type { ReactNode } from 'react'
import { cn } from '@/lib/site'

/** Every home section opens the same way: number + what it is, then a line
 *  in my voice about what it shows, then the content. */
export function Section({
  id,
  index,
  eyebrow,
  tagline,
  lead,
  aside,
  children,
  className,
}: {
  id: string
  index: number
  eyebrow: string
  tagline: string
  lead?: ReactNode
  aside?: ReactNode
  children: ReactNode
  className?: string
}) {
  const headingId = `${id}-title`
  return (
    <section id={id} aria-labelledby={headingId} className={cn('scroll-mt-24 py-14 sm:py-20', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="mb-10 grid gap-6 sm:mb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="flex items-center gap-3 text-[0.8rem] font-medium text-fg-2">
              <span className="tabular-nums text-accent">{String(index).padStart(2, '0')}</span>
              <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
              {eyebrow}
            </p>
            <h2
              id={headingId}
              className="mt-4 max-w-3xl text-balance text-[clamp(1.9rem,4.4vw,3.2rem)] font-semibold leading-[1.06] tracking-[-0.035em]"
            >
              {tagline}
            </h2>
            {lead ? <p className="mt-4 max-w-2xl text-pretty text-[1.05rem] leading-relaxed text-fg-2">{lead}</p> : null}
          </div>
          {aside ? <div className="lg:col-span-4 lg:justify-self-end">{aside}</div> : null}
        </header>
        {children}
      </div>
    </section>
  )
}

export function Chip({ children, tone = 'plain', className }: { children: ReactNode; tone?: 'plain' | 'accent'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.78rem] font-medium',
        tone === 'accent' ? 'border-accent/30 bg-accent-soft text-accent' : 'border-line bg-surface-2 text-fg-2',
        className,
      )}
    >
      {children}
    </span>
  )
}
