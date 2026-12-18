import { systemTrace } from '@/content/profile'
import { cn } from '@/lib/site'

/**
 * Hero instrument: an illustrative agent run, drawn in once on load with
 * CSS only (runs before hydration; reduced motion shows it complete).
 * It sketches the pattern behind Rootline + EvalForge; it is labelled as an
 * illustration, not presented as a recorded run.
 */
export function SystemTrace() {
  const last = systemTrace.length - 1
  return (
    <figure className="card relative overflow-hidden rounded-2xl" aria-labelledby="trace-caption">
      <div className="flex items-center justify-between border-b hairline px-4 py-2.5">
        <span className="flex items-center gap-2 font-mono text-[0.7rem] text-text-tertiary">
          <span className="trace-live size-1.5 rounded-full bg-accent" aria-hidden="true" />
          agent.run()
        </span>
        <span className="font-mono text-[0.65rem] text-text-tertiary">illustrative trace</span>
      </div>
      <ol className="relative px-4 py-4" aria-label="Steps of an agent run">
        <span
          aria-hidden="true"
          className="trace-spine absolute bottom-7 left-[1.71rem] top-7 w-px bg-gradient-to-b from-border-strong via-border-strong to-accent"
        />
        {systemTrace.map((step, index) => {
          const isLast = index === last
          const isGate = step.label === 'approval'
          return (
            <li
              key={step.label}
              className="trace-row relative flex items-center gap-3 py-1.5"
              style={{ animationDelay: `${0.25 + index * 0.28}s` }}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 grid size-[1.15rem] shrink-0 place-items-center rounded-full border bg-bg-card',
                  isLast ? 'border-accent' : isGate ? 'border-text-secondary' : 'border-border-strong',
                )}
              >
                <span className={cn('size-1.5 rounded-full', isLast ? 'bg-accent' : 'bg-text-tertiary')} />
              </span>
              <span className="w-[5.6rem] shrink-0 font-mono text-[0.72rem] text-text-secondary">{step.label}</span>
              <span
                className={cn(
                  'truncate font-mono text-[0.72rem]',
                  isLast
                    ? 'rounded border border-accent-line bg-accent-soft px-1.5 py-px font-medium text-accent'
                    : 'text-text-tertiary',
                )}
              >
                {step.detail}
              </span>
            </li>
          )
        })}
      </ol>
      <figcaption id="trace-caption" className="border-t hairline px-4 py-3 text-xs leading-relaxed text-text-tertiary">
        Evidence first, a human gate before any action, and an eval gate before anything ships.
      </figcaption>
    </figure>
  )
}
