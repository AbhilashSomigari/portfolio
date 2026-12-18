import Link from 'next/link'
import { links } from '@/content/links'
import { caseStudies } from '@/content/case-studies'
import { Container } from '@/components/ui/Container'
import { ExternalLink } from '@/components/ui/ExternalLink'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t hairline">
      <Container className="grid gap-10 py-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-2xl text-text">{links.name}</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
            Numbers in the case studies link to the README, results file or résumé they came from.
          </p>
        </div>
        <nav aria-label="Case studies" className="md:col-span-4">
          <p className="eyebrow mb-3">Case studies</p>
          <ul className="space-y-1.5 text-sm">
            {caseStudies.map((study) => (
              <li key={study.slug}>
                <Link href={`/work/${study.slug}`} className="text-text-secondary transition-colors hover:text-text">
                  {study.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="eyebrow mb-3">Elsewhere</p>
          <ul className="space-y-1.5 text-sm text-text-secondary">
            <li>
              <ExternalLink href={links.github} className="hover:text-text">
                GitHub
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href={links.linkedin} className="hover:text-text">
                LinkedIn
              </ExternalLink>
            </li>
            <li>
              <a href={`mailto:${links.email}`} className="hover:text-text">
                Email
              </a>
            </li>
            <li>
              <a href={links.resume} className="hover:text-text">
                Résumé (PDF)
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <Container>
        <div className="flex flex-col gap-2 border-t hairline py-6 font-mono text-[0.7rem] text-text-tertiary sm:flex-row sm:justify-between">
          <span>Built with Next.js, Tailwind CSS and Motion. Statically generated, no tracking.</span>
          <span>Press ⌘K / Ctrl K to navigate</span>
        </div>
      </Container>
    </footer>
  )
}
