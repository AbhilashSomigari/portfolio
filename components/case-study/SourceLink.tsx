import { FileText } from 'lucide-react'
import type { Source } from '@/content/types'
import { links } from '@/content/links'
import { ExternalLink } from '@/components/ui/ExternalLink'
import { GitHubIcon } from '@/components/ui/BrandIcons'

/** Link to the file a claim comes from. The résumé gets its cache-busting version. */
export function SourceLink({ source, className = '' }: { source: Source; className?: string }) {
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
