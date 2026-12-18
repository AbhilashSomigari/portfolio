import { FileText } from 'lucide-react'
import type { Source } from '@/content/types'
import { links } from '@/content/links'
import { ExternalLink } from '@/components/ui/ExternalLink'
import { GitHubIcon } from '@/components/ui/BrandIcons'

/**
 * Link to the file a claim comes from. The résumé gets its cache-busting
 * version. A manuscript in preparation has no public copy, so it is named
 * without a link.
 */
export function SourceLink({ source, className = '' }: { source: Source; className?: string }) {
  if (!source.href) {
    return (
      <span className="inline-flex items-center gap-1.5 text-fg-2">
        <FileText className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{source.label}</span>
      </span>
    )
  }
  const isResume = source.href === '/resume.pdf'
  const href = isResume ? links.resume : source.href
  const icon = isResume ? (
    <FileText className="size-3.5 shrink-0" aria-hidden="true" />
  ) : source.href.includes('github.com') ? (
    <GitHubIcon className="size-3.5 shrink-0" />
  ) : null
  return (
    <ExternalLink href={href} className={`gap-1.5 ${className}`}>
      {icon}
      <span>{source.label}</span>
    </ExternalLink>
  )
}
