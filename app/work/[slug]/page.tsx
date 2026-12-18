import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Play } from 'lucide-react'
import { caseStudies, getCaseStudy, nextCaseStudy } from '@/content/case-studies'
import { links } from '@/content/links'
import { SITE_URL } from '@/lib/site'
import { Container } from '@/components/ui/Container'
import { ExternalLink } from '@/components/ui/ExternalLink'
import { TagList } from '@/components/ui/Tag'
import { MetricCard } from '@/components/case-study/MetricCard'
import { CaseSection, Prose } from '@/components/case-study/CaseSection'
import { Toc } from '@/components/case-study/Toc'
import { ArchitectureDiagram } from '@/components/case-study/ArchitectureDiagram'
import { ResultsTable } from '@/components/case-study/ResultsTable'
import { SourceLink } from '@/components/case-study/SourceLink'
import { ConfidenceSpeed } from '@/components/instruments/ConfidenceSpeed'

export const dynamicParams = false

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = getCaseStudy((await params).slug)
  if (!study) return {}
  const url = `/work/${study.slug}`
  return {
    title: `${study.title}: case study`,
    description: study.oneLiner,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: `${study.title} · ${links.shortName}`, description: study.oneLiner, url },
    twitter: { card: 'summary_large_image', title: `${study.title} · ${links.shortName}`, description: study.oneLiner },
  }
}

const SECTIONS = [
  { id: 'problem', label: 'Problem' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'decisions', label: 'Engineering decisions' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'evaluation', label: 'Evaluation' },
  { id: 'results', label: 'Results' },
  { id: 'next', label: 'What’s next' },
  { id: 'sources', label: 'Sources' },
] as const

export default async function CaseStudyPage({ params }: Props) {
  const study = getCaseStudy((await params).slug)
  if (!study) notFound()
  const next = nextCaseStudy(study.slug)
  const images = study.media?.filter((item) => item.kind === 'image') ?? []
  const videos = study.media?.filter((item) => item.kind === 'video-link') ?? []
  let figure = 1

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: `${study.title}: ${study.oneLiner}`,
    description: study.oneLiner,
    author: { '@type': 'Person', name: links.name, url: SITE_URL },
    url: `${SITE_URL}/work/${study.slug}`,
    keywords: study.stack.join(', '),
    isBasedOn: `https://github.com/AbhilashSomigari/${study.repo}`,
  }

  return (
    <article aria-labelledby="case-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />

      {/* Header */}
      <header className="relative overflow-hidden pb-12 pt-32 sm:pt-36 md:pb-16">
        <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 -z-10" />
        <Container>
          <Link
            href="/#work"
            className="group inline-flex items-center gap-1.5 font-mono text-[0.72rem] text-text-tertiary transition-colors hover:text-text"
          >
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            All work
          </Link>
          <p className="eyebrow mt-8">{study.kicker}</p>
          <h1 id="case-title" className="font-display mt-4 text-[clamp(2.6rem,7vw,5.25rem)] leading-[0.98] tracking-[-0.025em] text-text text-balance">
            {study.title}
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-snug text-text-secondary text-balance sm:text-2xl">{study.oneLiner}</p>

          <dl className="mt-10 grid gap-6 border-t hairline pt-6 text-sm sm:grid-cols-3">
            <div>
              <dt className="eyebrow">Context</dt>
              <dd className="mt-1.5 text-text-secondary">{study.context}</dd>
            </div>
            <div>
              <dt className="eyebrow">Period</dt>
              <dd className="mt-1.5 text-text-secondary">{study.period}</dd>
            </div>
            <div>
              <dt className="eyebrow">Links</dt>
              <dd className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                {study.links.map((link) => (
                  <ExternalLink key={link.href} href={link.href} className="text-text hover:text-accent">
                    {link.label}
                  </ExternalLink>
                ))}
              </dd>
            </div>
          </dl>
          <div className="mt-6">
            <TagList items={study.stack} label="Technology stack" />
          </div>

          <ul className="mt-12 grid gap-4 md:grid-cols-3" aria-label="Headline results">
            {study.metrics.map((metric) => (
              <li key={metric.label}>
                <MetricCard metric={metric} />
              </li>
            ))}
          </ul>
        </Container>
      </header>

      {/* Body */}
      <Container className="grid gap-12 pb-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <Toc items={SECTIONS} />
        </aside>

        <div className="min-w-0 space-y-16 lg:col-span-9">
          <CaseSection id="problem" index={1} title="Problem">
            <Prose paragraphs={study.problem} />
          </CaseSection>

          <CaseSection id="architecture" index={2} title="Architecture">
            <Prose paragraphs={[study.architecture.intro]} />
            <div className="mt-8">
              <ArchitectureDiagram diagram={study.architecture.diagram} figure={figure++} />
            </div>
            {study.instrument === 'confidence-speed' ? (
              <div className="mt-6">
                <ConfidenceSpeed />
              </div>
            ) : null}
            {videos.length > 0 ? (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {videos.map((video) => (
                  <li key={video.src}>
                    <a
                      href={video.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card group flex h-full items-center gap-4 rounded-2xl p-5 transition-colors hover:border-border-strong"
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-accent-line bg-accent-soft text-accent transition-transform group-hover:scale-105">
                        <Play className="size-4 translate-x-px" aria-hidden="true" />
                      </span>
                      <span className="text-sm leading-snug text-text-secondary">
                        <span className="block text-text">{video.caption}</span>
                        <span className="mt-0.5 block font-mono text-[0.68rem] text-text-tertiary">Video on GitHub ↗</span>
                      </span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </CaseSection>

          <CaseSection id="decisions" index={3} title="Engineering decisions">
            <ol className="space-y-4">
              {study.decisions.map((decision, index) => (
                <li key={decision.title} className="card rounded-2xl p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-medium text-text">
                      <span className="mr-2 font-mono text-xs text-text-tertiary">{String(index + 1).padStart(2, '0')}</span>
                      {decision.title}
                    </h3>
                    {decision.ref ? (
                      <span className="font-mono text-[0.68rem] text-text-tertiary">Decision log {decision.ref}</span>
                    ) : null}
                  </div>
                  <dl className="mt-4 grid gap-4 text-[0.92rem] leading-relaxed md:grid-cols-3">
                    <div>
                      <dt className="eyebrow mb-1.5">Choice</dt>
                      <dd className="text-text-secondary">{decision.choice}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow mb-1.5">Why</dt>
                      <dd className="text-text-secondary">{decision.why}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow mb-1.5">Trade-off</dt>
                      <dd className="text-text-secondary">{decision.tradeoff}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ol>
          </CaseSection>

          <CaseSection id="challenges" index={4} title="Challenges and fixes">
            <ol className="divide-y divide-border border-y hairline">
              {study.challenges.map((challenge) => (
                <li key={challenge.title} className="grid gap-3 py-6 md:grid-cols-[14rem_1fr] md:gap-8">
                  <h3 className="font-display text-xl leading-snug text-text">{challenge.title}</h3>
                  <div className="space-y-3 text-[0.95rem] leading-relaxed">
                    <p className="text-text-secondary">
                      <span className="mr-2 font-mono text-[0.68rem] uppercase tracking-wider text-text-tertiary">Problem</span>
                      {challenge.problem}
                    </p>
                    <p className="text-text">
                      <span className="mr-2 font-mono text-[0.68rem] uppercase tracking-wider text-accent">Fix</span>
                      {challenge.fix}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </CaseSection>

          <CaseSection id="evaluation" index={5} title="Evaluation">
            <Prose paragraphs={study.evaluation.method} />
            <div className="mt-8 space-y-6">
              {study.evaluation.tables.map((table) => (
                <ResultsTable key={table.caption} table={table} />
              ))}
            </div>
            {images.map((image) => (
              <figure key={image.src} className="mt-8 overflow-hidden rounded-2xl border border-border bg-bg-card">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width ?? 1200}
                  height={image.height ?? 800}
                  sizes="(min-width: 1024px) 52rem, 100vw"
                  className="h-auto w-full"
                />
                <figcaption className="border-t hairline px-5 py-3 text-xs leading-relaxed text-text-tertiary">
                  Fig. {figure++}: {image.caption}
                </figcaption>
              </figure>
            ))}
            <div className="mt-8 rounded-2xl border border-dashed border-border-strong p-6">
              <h3 className="eyebrow mb-3">Caveats</h3>
              <ul className="space-y-2 text-[0.92rem] leading-relaxed text-text-secondary">
                {study.evaluation.caveats.map((caveat) => (
                  <li key={caveat} className="relative pl-5">
                    <span className="absolute left-0 top-[0.7em] h-px w-2.5 bg-text-tertiary" aria-hidden="true" />
                    {caveat}
                  </li>
                ))}
              </ul>
            </div>
          </CaseSection>

          <CaseSection id="results" index={6} title="Results">
            <ul className="space-y-4">
              {study.results.map((result) => (
                <li key={result} className="flex gap-4 text-[1.05rem] leading-relaxed text-text">
                  <span className="mt-[0.7em] h-px w-4 shrink-0 bg-accent" aria-hidden="true" />
                  {result}
                </li>
              ))}
            </ul>
          </CaseSection>

          <CaseSection id="next" index={7} title="What’s next">
            <ul className="space-y-2.5 text-[0.98rem] leading-relaxed text-text-secondary">
              {study.next.map((item) => (
                <li key={item} className="relative pl-5">
                  <span className="absolute left-0 top-[0.7em] h-px w-2.5 bg-text-tertiary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </CaseSection>

          <CaseSection id="sources" index={8} title="Sources">
            <p className="max-w-[68ch] text-sm leading-relaxed text-text-secondary">
              Every number and claim on this page comes from one of these. Repository docs are linked at their current
              version on <code className="font-mono text-xs">main</code>.
            </p>
            <ul className="mt-5 divide-y divide-border border-y hairline">
              {study.sources.map((source) => (
                <li key={source.href + source.label} className="py-3 text-sm">
                  <SourceLink source={source} className="text-text hover:text-accent" />
                </li>
              ))}
            </ul>
          </CaseSection>
        </div>
      </Container>

      {/* Next case study */}
      <Container className="mt-16">
        <Link
          href={`/work/${next.slug}`}
          className="card group flex flex-col gap-4 rounded-3xl p-8 transition-colors hover:border-border-strong sm:flex-row sm:items-end sm:justify-between sm:p-10"
        >
          <span>
            <span className="eyebrow block">Next case study</span>
            <span className="font-display mt-3 block text-4xl text-text sm:text-5xl">{next.title}</span>
            <span className="mt-2 block max-w-xl text-sm text-text-secondary">{next.oneLiner}</span>
          </span>
          <ArrowRight className="size-7 shrink-0 text-text-tertiary transition-all group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
        </Link>
      </Container>
    </article>
  )
}
