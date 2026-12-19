import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Clock, Lightbulb, Play, Target, Wrench } from 'lucide-react'
import type { CaseStudy } from '@/content/types'
import { statusLabel } from '@/lib/portfolio'
import { nextCaseStudy, previousCaseStudy, readingMinutes } from '@/content/case-studies'
import { links } from '@/content/links'
import { SITE_URL, cn } from '@/lib/site'
import { repoUrl } from '@/lib/github'
import { Evidence, Ext, IconLink } from '@/components/ui/Evidence'
import { Chip } from '@/components/home/Section'
import { Toc } from '@/components/case-study/Toc'
import { StackDiagram } from '@/components/case-study/StackDiagram'
import { ResultsTable } from '@/components/case-study/ResultsTable'
import { SourceLink } from '@/components/case-study/SourceLink'
import { ConfidenceSpeed } from '@/components/instruments/ConfidenceSpeed'
import { ResectionSchematic } from '@/components/visuals/ResectionSchematic'

const SECTIONS = [
  { id: 'problem', label: 'Problem' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'decisions', label: 'Design decisions' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'evaluation', label: 'Evaluation' },
  { id: 'results', label: 'Results' },
  { id: 'next', label: 'What’s next' },
  { id: 'sources', label: 'Sources' },
] as const

function CaseSection({ id, index, title, children }: { id: string; index: number; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      <h2 id={`${id}-title`} className="flex items-baseline gap-3 text-[1.75rem] font-semibold tracking-[-0.03em] sm:text-[2rem]">
        <span className="text-[0.95rem] font-medium tabular-nums text-accent">{String(index).padStart(2, '0')}</span>
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="max-w-[68ch] space-y-5">
      {paragraphs.map((paragraph, i) => (
        <p key={paragraph} className={cn('text-pretty leading-[1.75]', i === 0 ? 'text-[1.125rem] text-fg' : 'text-[1.0625rem] text-fg-2')}>
          {paragraph}
        </p>
      ))}
    </div>
  )
}

const GLANCE = [
  { key: 'problem', title: 'The problem', icon: Target },
  { key: 'built', title: 'What I built', icon: Wrench },
  { key: 'result', title: 'What it proved', icon: Lightbulb },
] as const

/** The full case study: header, a 30-second summary, then the long read. */
export function CaseStudyArticle({ study }: { study: CaseStudy }) {
  const next = nextCaseStudy(study.slug)
  const previous = previousCaseStudy(study.slug)
  const minutes = readingMinutes(study)
  const images = study.media?.filter((item) => item.kind === 'image') ?? []
  const videos = study.media?.filter((item) => item.kind === 'video-link') ?? []
  // The repo itself gets the main button; other links (PyPI, videos) follow it.
  const otherLinks = study.links.filter((link) => link.href.replace(/\/$/, '') !== `https://github.com/AbhilashSomigari/${study.repo}`)
  const decisionLog = study.sources.find((source) => source.href?.endsWith('docs/DECISIONS.md'))
  // Fig. 1 is the architecture diagram; images are numbered after it.
  let figure = 2

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: `${study.title}: ${study.oneLiner}`,
    description: study.oneLiner,
    author: { '@type': 'Person', name: links.name, url: SITE_URL },
    url: `${SITE_URL}/work/${study.slug}`,
    keywords: study.stack.join(', '),
    ...(study.repo ? { isBasedOn: `https://github.com/AbhilashSomigari/${study.repo}` } : {}),
  }

  return (
    <article aria-labelledby="case-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />

      {/* Header */}
      <header className="mx-auto max-w-6xl px-5 pb-10 pt-32 sm:px-8 sm:pt-36">
        <Link href="/#work" className="group inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-fg-2 hover:text-fg">
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
          All work
        </Link>
        <p className="mt-8 text-[0.9rem] font-medium text-accent">{study.kicker}</p>
        <h1 id="case-title" className="mt-3 text-balance text-[clamp(2.6rem,7vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
          {study.title}
        </h1>
        <p className="mt-5 max-w-3xl text-balance text-[clamp(1.2rem,2.2vw,1.55rem)] leading-snug tracking-[-0.015em] text-fg-2">
          {study.oneLiner}
        </p>

        <ul className="mt-6 flex flex-wrap gap-2" aria-label="About this project">
          {statusLabel(study.status) ? (
            <li>
              <Chip tone="accent">{statusLabel(study.status)}</Chip>
            </li>
          ) : null}
          <li>
            <Chip>{study.context}</Chip>
          </li>
          <li>
            <Chip>{study.period}</Chip>
          </li>
          <li>
            <Chip>
              <Clock className="mr-1 size-3" aria-hidden="true" />
              {minutes} min read
            </Chip>
          </li>
        </ul>

        {study.repo || study.linkedinPost || otherLinks.length > 0 ? (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {study.repo ? (
              <IconLink href={repoUrl(study.repo)} icon="github" primary>
                View the code
              </IconLink>
            ) : null}
            {study.linkedinPost ? (
              <IconLink href={study.linkedinPost} icon="linkedin">
                LinkedIn post
              </IconLink>
            ) : null}
            {otherLinks.map((link) => (
              <Ext
                key={link.href}
                href={link.href}
                className="rounded-full border border-line bg-surface px-3 py-1.5 text-[0.8rem] font-medium transition-colors hover:border-line-strong hover:bg-surface-2"
              >
                {link.label}
              </Ext>
            ))}
          </div>
        ) : null}

        <ul
          className="mt-10 grid gap-px overflow-hidden rounded-panel border border-line bg-line md:grid-cols-3"
          aria-label="Headline results"
        >
          {study.metrics.map((metric) => (
            <li key={metric.label} className="flex flex-col bg-surface p-6">
              <p className="text-[clamp(2.2rem,4vw,2.9rem)] font-semibold leading-none tracking-[-0.045em] tabular-nums">{metric.value}</p>
              <p className="mt-3 flex-1 text-[0.95rem] leading-snug text-fg-2">{metric.label}</p>
              <Evidence context={metric.context} sources={[metric.source]} className="mt-4" />
            </li>
          ))}
        </ul>
      </header>

      {/* At a glance */}
      <section aria-labelledby="glance-title" className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 id="glance-title" className="label">
          At a glance
        </h2>
        <ol className="mt-3 grid gap-4 md:grid-cols-3">
          {GLANCE.map((item, i) => (
            <li key={item.key} className={cn('panel p-6', i === 2 && 'border-accent/30 bg-accent-soft')}>
              <p className="flex items-center gap-2 text-[0.9rem] font-semibold">
                <item.icon className="size-4 text-accent" aria-hidden="true" />
                {item.title}
              </p>
              <p className="mt-3 text-pretty text-[1rem] leading-relaxed text-fg-2">{study.summary[item.key]}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Body */}
      <div className="mx-auto mt-16 grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <Toc items={SECTIONS} minutes={minutes} />
        </aside>

        <div className="min-w-0 space-y-20 lg:col-span-9">
          <CaseSection id="problem" index={1} title="The problem">
            <Prose paragraphs={study.problem} />
          </CaseSection>

          <CaseSection id="architecture" index={2} title="Architecture">
            <Prose paragraphs={[study.architecture.intro]} />
            <div className="mt-8">
              <StackDiagram diagram={study.architecture.diagram} figure={1} />
            </div>
            {study.instrument === 'confidence-speed' ? (
              <div className="mt-6">
                <ConfidenceSpeed />
              </div>
            ) : null}
            {study.instrument === 'resection' ? (
              <div className="mt-6">
                <ResectionSchematic />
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
                      className="panel group flex h-full items-center gap-4 p-5 transition-colors hover:border-line-strong"
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition-transform group-hover:scale-105">
                        <Play className="size-4 translate-x-px" aria-hidden="true" />
                      </span>
                      <span className="text-[0.95rem] leading-snug">
                        <span className="block font-medium">{video.caption}</span>
                        <span className="mt-0.5 block text-[0.8rem] text-fg-3">Video on GitHub</span>
                      </span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </CaseSection>

          <CaseSection id="decisions" index={3} title="Design decisions">
            <p className="mb-6 max-w-[68ch] text-[1rem] leading-relaxed text-fg-2">
              The choices that shaped the system, why I made them, and what each one cost.
            </p>
            <ol className="space-y-4">
              {study.decisions.map((decision, index) => (
                <li key={decision.title} className="panel p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="flex items-baseline gap-3 text-[1.2rem] font-semibold leading-snug tracking-[-0.02em]">
                      <span className="text-[0.85rem] font-medium tabular-nums text-fg-3">{String(index + 1).padStart(2, '0')}</span>
                      {decision.title}
                    </h3>
                    {decision.ref ? (
                      decisionLog?.href ? (
                        <Ext
                          href={decisionLog.href}
                          className="shrink-0 rounded-full bg-surface-2 px-2.5 py-0.5 text-[0.75rem] font-medium text-fg-2 hover:text-fg"
                        >
                          {decision.ref}
                          <span className="sr-only"> in the decision log</span>
                        </Ext>
                      ) : (
                        <Chip>{decision.ref}</Chip>
                      )
                    ) : null}
                  </div>
                  <dl className="mt-5 space-y-4 text-[1rem] leading-relaxed">
                    {[
                      {
                        term: 'Choice',
                        text: decision.choice,
                        tone: 'text-fg',
                      },
                      { term: 'Why', text: decision.why, tone: 'text-fg-2' },
                      {
                        term: 'Trade-off',
                        text: decision.tradeoff,
                        tone: 'text-fg-2',
                      },
                    ].map((row) => (
                      <div key={row.term} className="grid gap-1 sm:grid-cols-[6.5rem_1fr] sm:gap-4">
                        <dt className="text-[0.85rem] font-semibold text-fg-3 sm:pt-0.5">{row.term}</dt>
                        <dd className={cn('max-w-[64ch]', row.tone)}>{row.text}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ol>
          </CaseSection>

          <CaseSection id="challenges" index={4} title="Challenges and fixes">
            <ol className="space-y-4">
              {study.challenges.map((challenge) => (
                <li key={challenge.title} className="panel p-6 sm:p-7">
                  <h3 className="text-[1.2rem] font-semibold leading-snug tracking-[-0.02em]">{challenge.title}</h3>
                  <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
                    <div className="rounded-card bg-surface-2 p-4">
                      <p className="flex items-center gap-1.5 text-[0.8rem] font-semibold text-warn">
                        <CircleAlert className="size-3.5" aria-hidden="true" />
                        Problem
                      </p>
                      <p className="mt-2 text-[0.98rem] leading-relaxed text-fg-2">{challenge.problem}</p>
                    </div>
                    <ArrowRight className="hidden size-5 self-center text-fg-3 md:block" aria-hidden="true" />
                    <div className="rounded-card border border-accent/25 bg-accent-soft p-4">
                      <p className="flex items-center gap-1.5 text-[0.8rem] font-semibold text-accent">
                        <Wrench className="size-3.5" aria-hidden="true" />
                        Fix
                      </p>
                      <p className="mt-2 text-[0.98rem] leading-relaxed text-fg">{challenge.fix}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </CaseSection>

          <CaseSection id="evaluation" index={5} title="Evaluation">
            <ol className="max-w-[70ch] space-y-5">
              {study.evaluation.method.map((step, i) => (
                <li key={step} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="grid size-7 place-items-center rounded-full bg-surface-2 text-[0.8rem] font-semibold tabular-nums text-fg-2">
                    {i + 1}
                  </span>
                  <p className="pt-0.5 text-pretty text-[1.0625rem] leading-[1.75] text-fg-2">{step}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 space-y-6">
              {study.evaluation.tables.map((table) => (
                <ResultsTable key={table.caption} table={table} />
              ))}
            </div>
            {images.map((image) => (
              <figure key={image.src} className="mt-8 overflow-hidden rounded-panel border border-line bg-surface">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width ?? 1200}
                  height={image.height ?? 800}
                  sizes="(min-width: 1024px) 52rem, 100vw"
                  className="h-auto w-full"
                />
                <figcaption className="border-t border-line px-5 py-3 text-[0.85rem] leading-relaxed text-fg-2">
                  <span className="font-semibold text-fg">Fig. {figure++}.</span> {image.caption}
                </figcaption>
              </figure>
            ))}
            <div className="mt-8 rounded-panel border border-warn/30 bg-surface p-6">
              <h3 className="flex items-center gap-2 text-[1rem] font-semibold">
                <CircleAlert className="size-4 text-warn" aria-hidden="true" />
                What this doesn’t show
              </h3>
              <ul className="mt-3 space-y-2 text-[0.98rem] leading-relaxed text-fg-2">
                {study.evaluation.caveats.map((caveat) => (
                  <li key={caveat} className="relative max-w-[68ch] pl-5">
                    <span className="absolute left-0 top-[0.75em] size-1.5 rounded-full bg-warn" aria-hidden="true" />
                    {caveat}
                  </li>
                ))}
              </ul>
            </div>
          </CaseSection>

          <CaseSection id="results" index={6} title="Results">
            <ul className="space-y-4">
              {study.results.map((result) => (
                <li key={result} className="flex max-w-[70ch] gap-3 text-[1.0625rem] leading-relaxed">
                  <CheckCircle2 className="mt-1 size-5 shrink-0 text-good" aria-hidden="true" />
                  {result}
                </li>
              ))}
            </ul>
          </CaseSection>

          <CaseSection id="next" index={7} title="What’s next">
            <ul className="space-y-3">
              {study.next.map((item) => (
                <li key={item} className="flex max-w-[70ch] gap-3 text-[1rem] leading-relaxed text-fg-2">
                  <ArrowRight className="mt-1 size-4 shrink-0 text-fg-3" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </CaseSection>

          <CaseSection id="sources" index={8} title="Sources">
            <p className="max-w-[68ch] text-[1rem] leading-relaxed text-fg-2">
              {study.status === 'manuscript' ? (
                <>
                  Every number and claim on this page comes from one of these. The manuscript is in preparation, so it isn’t public yet; the
                  résumé is linked.
                </>
              ) : (
                <>
                  Every number and claim on this page comes from one of these files, linked at their current version on{' '}
                  <code className="rounded bg-surface-2 px-1 text-[0.9em]">main</code>.
                </>
              )}
            </p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {study.sources.map((source) => (
                <li
                  key={(source.href ?? '') + source.label}
                  className="relative min-w-0 rounded-card border border-line bg-surface px-4 py-3 text-[0.9rem] font-medium transition-colors has-[a:hover]:border-line-strong has-[a:hover]:bg-surface-2"
                >
                  <SourceLink source={source} className="after:absolute after:inset-0 after:content-['']" />
                </li>
              ))}
            </ul>
          </CaseSection>
        </div>
      </div>

      {/* Previous / next */}
      <nav aria-label="More case studies" className="mx-auto mt-20 grid max-w-6xl gap-4 px-5 sm:px-8 md:grid-cols-2">
        {[
          { study: previous, label: 'Previous case study', align: '' },
          {
            study: next,
            label: 'Next case study',
            align: 'md:text-right md:items-end',
          },
        ].map((item) => (
          <Link
            key={item.label}
            href={`/work/${item.study.slug}`}
            className={cn('panel group flex flex-col gap-2 p-6 transition-colors hover:border-line-strong sm:p-8', item.align)}
          >
            <span className="label">{item.label}</span>
            <span className="text-[1.6rem] font-semibold tracking-[-0.03em] group-hover:text-accent">{item.study.title}</span>
            <span className="max-w-md text-[0.9rem] leading-relaxed text-fg-2">{item.study.oneLiner}</span>
          </Link>
        ))}
      </nav>
    </article>
  )
}
