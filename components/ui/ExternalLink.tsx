import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/site'

/** Link that opens in a new tab and says so to screen readers. */
export function ExternalLink({
  href,
  children,
  className,
  icon = true,
}: {
  href: string
  children: ReactNode
  className?: string
  icon?: boolean
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn('group inline-flex items-center gap-1', className)}>
      {children}
      {icon ? (
        <ArrowUpRight
          className="size-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      ) : null}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}
