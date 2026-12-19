import { cn } from '@/lib/site'

/**
 * RexoN's mark: a core node inside a ring, with a satellite on a tilted orbit.
 * `orbit` animates the satellite (CSS, stopped under reduced motion).
 */
export function RexonMark({ className, orbit = false }: { className?: string; orbit?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn('shrink-0', className)}>
      <circle cx="12" cy="12" r="10.25" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" />
      <ellipse
        cx="12"
        cy="12"
        rx="10.25"
        ry="4.2"
        transform="rotate(-32 12 12)"
        stroke="var(--accent)"
        strokeOpacity="0.55"
        strokeWidth="1.1"
      />
      <circle cx="12" cy="12" r="3.4" fill="var(--accent)" />
      <circle cx="12" cy="12" r="5.6" stroke="var(--accent)" strokeOpacity="0.35" strokeWidth="1" />
      <g className={orbit ? 'rexon-orbit' : undefined}>
        <g transform="rotate(-32 12 12)">
          <circle cx="22.25" cy="12" r="1.7" fill="currentColor" />
        </g>
      </g>
    </svg>
  )
}
