import type { ReactNode } from 'react'
import { caseStudies } from '@/content/case-studies'
import { SiteNav } from '@/components/layout/SiteNav'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { CommandPalette } from '@/components/layout/CommandPalette'
import { RexonLauncher } from '@/components/rexon/RexonLauncher'

/** Header, main landmark, footer, ⌘K palette and RexoN for the site pages. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-fg px-4 py-2 text-sm text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteNav />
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
      <RexonLauncher />
    </>
  )
}
