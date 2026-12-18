import { ChevronDown } from 'lucide-react'
import type { Metric } from '@/content/types'
import { SourceLink } from './SourceLink'

/**
 * A headline number with a disclosure that explains how it was measured and
 * links to the exact source file. <details> keeps it keyboard- and
 * screen-reader-accessible with no JavaScript.
 */
export function MetricCard({ metric }: { metric: Metric }) {
  return (
    <div className="card flex h-full flex-col rounded-2xl p-5">
      <p className="font-display text-4xl leading-none text-text sm:text-[2.6rem]">{metric.value}</p>
      <p className="mt-2 text-sm leading-snug text-text-secondary">{metric.label}</p>
      <details className="details-reset group mt-auto pt-4">
        <summary className="inline-flex cursor-pointer select-none items-center gap-1.5 rounded font-mono text-[0.7rem] text-text-tertiary transition-colors hover:text-accent">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          How this was measured
          <ChevronDown className="size-3 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="mt-3 space-y-2 border-t hairline pt-3 text-xs leading-relaxed text-text-secondary">
          {metric.context ? <p>{metric.context}</p> : null}
          <p className="text-text-tertiary">
            Source: <SourceLink source={metric.source} className="text-accent hover:underline" />
          </p>
        </div>
      </details>
    </div>
  )
}
