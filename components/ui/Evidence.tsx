import type { ReactNode } from 'react'
import { ArrowUpRight, FileText, Mail } from 'lucide-react'
import type { Source } from '@/content/types'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/BrandIcons'
import { SourceLink } from '@/components/case-study/SourceLink'
import { contacts } from '@/lib/portfolio'
import { cn } from '@/lib/site'

type ContactKind = (typeof contacts)[number]['kind']

export function ContactIcon({ kind, className = 'size-4' }: { kind: ContactKind; className?: string }) {
  if (kind === 'github') return <GitHubIcon className={className} />
  if (kind === 'linkedin') return <LinkedInIcon className={className} />
  if (kind === 'email') return <Mail className={className} aria-hidden="true" />
  return <FileText className={className} aria-hidden="true" />
}

/** The four contact actions, styled by the caller. */
export function ContactLinks({ className, itemClassName }: { className?: string; itemClassName?: string }) {
  return (
    <ul className={className}>
      {contacts.map((contact) => (
        <li key={contact.kind}>
          <a
            href={contact.href}
            {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={itemClassName}
          >
            <ContactIcon kind={contact.kind} />
            <span>{contact.label}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/** External text link with an arrow and a screen-reader note. */
export function Ext({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn('inline-flex items-center gap-1', className)}>
      {children}
      <ArrowUpRight className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

const ICONS = { github: GitHubIcon, linkedin: LinkedInIcon } as const

/** Pill button for an outside profile or post: icon plus a visible label. */
export function IconLink({
  href,
  icon,
  children,
  primary = false,
  className,
}: {
  href: string
  icon: keyof typeof ICONS
  children: ReactNode
  primary?: boolean
  className?: string
}) {
  const Icon = ICONS[icon]
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.8rem] font-medium transition-colors',
        primary
          ? 'border-fg bg-fg text-bg hover:opacity-85'
          : 'border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-2',
        className,
      )}
    >
      <Icon className="size-3.5" />
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

/**
 * A number's evidence on demand: how it was measured and the file(s) it came
 * from. Closed by default so cards stay calm; one click shows the receipts.
 */
export function Evidence({
  context,
  sources,
  className,
}: {
  context?: string
  sources: Source[]
  className?: string
}) {
  return (
    <details className={cn('group/ev details-reset relative z-10', className)}>
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full text-[0.72rem] font-medium text-fg-3 transition-colors hover:text-fg">
        <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
        Source
        <span className="transition-transform group-open/ev:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="mt-2 space-y-2 text-[0.8rem] leading-relaxed text-fg-2">
        {context ? <p>{context}</p> : null}
        <ul className="space-y-1">
          {sources.map((source) => (
            <li key={source.href + source.label}>
              <SourceLink source={source} className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent" />
            </li>
          ))}
        </ul>
      </div>
    </details>
  )
}
