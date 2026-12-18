import type { ReactNode } from 'react'
import { caseStudies } from '@/content/case-studies'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { CommandPalette } from '@/components/layout/CommandPalette'

/** Header, main landmark, footer and ⌘K palette for the site pages. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-text px-4 py-2 text-sm text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
      <CommandPalette
        caseStudies={caseStudies.map((study) => ({
          slug: study.slug,
          title: study.title,
          kicker: study.kicker,
          keywords: `${study.tags.join(' ')} ${study.stack.join(' ')}`,
        }))}
      />
    </>
  )
}
