import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowUpRight, FileText, Mail } from 'lucide-react'
import type { Metric } from '@/content/types'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/BrandIcons'
import { SourceLink } from '@/components/case-study/SourceLink'
import { contacts } from './data'
import { cn } from '@/lib/site'

export function ContactIcon({ kind, className = 'size-4' }: { kind: (typeof contacts)[number]['kind']; className?: string }) {
  if (kind === 'github') return <GitHubIcon className={className} />
  if (kind === 'linkedin') return <LinkedInIcon className={className} />
  if (kind === 'email') return <Mail className={className} aria-hidden="true" />
  return <FileText className={className} aria-hidden="true" />
}

/** The four contact actions, styled by the caller. */
export function ContactLinks({
  className,
  itemClassName,
  showLabels = true,
}: {
  className?: string
  itemClassName?: string
  showLabels?: boolean
}) {
  return (
    <ul className={className}>
      {contacts.map((contact) => (
        <li key={contact.kind}>
          <a
            href={contact.href}
            {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            aria-label={showLabels ? undefined : contact.label}
            className={itemClassName}
          >
            <ContactIcon kind={contact.kind} />
            {showLabels ? <span>{contact.label}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** External link with an arrow and a screen-reader note. */
export function Ext({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn('inline-flex items-center gap-1', className)}>
      {children}
      <ArrowUpRight className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

/** A number with its evidence: how it was measured and the file it came from. */
export function Evidence({ metric, className, summaryClassName }: { metric: Metric; className?: string; summaryClassName?: string }) {
  return (
    <details className={cn('group/ev details-reset', className)}>
      <summary
        className={cn(
          'inline-flex cursor-pointer list-none items-center gap-1.5 font-p-mono text-[0.68rem] text-p-text-3 transition-colors hover:text-p-text',
          summaryClassName,
        )}
      >
        <span className="size-1.5 rounded-full bg-p-accent" aria-hidden="true" />
        Source
        <span className="transition-transform group-open/ev:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="mt-2 space-y-2 text-[0.8rem] leading-relaxed text-p-text-2">
        {metric.context ? <p>{metric.context}</p> : null}
        <SourceLink source={metric.source} className="text-p-text underline decoration-p-line-strong underline-offset-4 hover:decoration-p-accent" />
      </div>
    </details>
  )
}

/** Internal link that keeps the preview prefix. */
export function PLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}
