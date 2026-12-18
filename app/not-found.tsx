import type { Metadata } from 'next'
import { Container } from '@/components/ui/Container'
import { ButtonLink } from '@/components/ui/Button'
import { SiteShell } from '@/components/layout/SiteShell'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <SiteShell>
    <section aria-labelledby="nf-title" className="pb-16 pt-40">
      <Container>
        <p className="eyebrow">404</p>
        <h1 id="nf-title" className="font-display mt-4 text-5xl text-text sm:text-6xl">
          No evidence for that page.
        </h1>
        <p className="mt-5 max-w-lg text-lg text-text-secondary">
          The link may be old or mistyped. The case studies and everything else are one click away.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/">Home</ButtonLink>
          <ButtonLink href="/work" variant="secondary">
            All projects
          </ButtonLink>
        </div>
      </Container>
    </section>
    </SiteShell>
  )
}
