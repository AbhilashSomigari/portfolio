import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { caseStudyCount, moreProjects, otherRepos, researchCaseCards, systemCaseStudies } from '@/lib/portfolio'
import { Evidence, Ext, IconLink } from '@/components/ui/Evidence'
import { Chip } from '@/components/home/Section'

export const metadata: Metadata = {
  title: 'All projects',
  description:
    'Case studies and projects in agentic AI, LLM evaluation, robotics, explainable computer vision and spatiotemporal deep learning.',
  alternates: { canonical: '/work' },
}

function Heading({ id, title, count }: { id: string; title: string; count: number }) {
  return (
    <h2 id={id} className="flex items-baseline gap-3 text-[1.6rem] font-semibold tracking-[-0.03em]">
      {title}
      <span className="text-[0.9rem] font-medium tabular-nums text-fg-3">{count}</span>
    </h2>
  )
}

type CaseCardData = (typeof systemCaseStudies)[number]

function CaseCard({ study }: { study: CaseCardData }) {
  return (
    <article className="panel flex h-full flex-col p-6 transition-colors hover:border-line-strong">
      <p className="flex flex-wrap items-center gap-2">
        <span className="label">{study.kicker}</span>
        {study.status ? <Chip tone="accent">{study.status}</Chip> : null}
      </p>
      <h3 className="mt-2 text-[1.45rem] font-semibold leading-tight tracking-[-0.03em]">
        <Link href={`/work/${study.slug}`} className="hover:text-accent">
          {study.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-pretty text-[0.95rem] leading-relaxed text-fg-2">{study.oneLiner}</p>
      <div className="mt-5 border-t border-line pt-4">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[1.75rem] font-semibold leading-none tracking-[-0.04em] tabular-nums">{study.metric.value}</span>
          <span className="text-[0.85rem] text-fg-2">{study.metric.label}</span>
        </p>
        <Evidence context={study.metric.context} sources={[study.metric.source]} className="mt-2" />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link
          href={`/work/${study.slug}`}
          className="group inline-flex items-center gap-1.5 rounded-full bg-fg px-3.5 py-1.5 text-[0.8rem] font-medium text-bg hover:opacity-85"
        >
          Case study<span className="sr-only">: {study.title}</span>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        {study.repoUrl ? (
          <IconLink href={study.repoUrl} icon="github">
            Code<span className="sr-only"> for {study.title} on GitHub</span>
          </IconLink>
        ) : null}
        {study.linkedinPost ? (
          <IconLink href={study.linkedinPost} icon="linkedin">
            Post
            <span className="sr-only"> about {study.title} on LinkedIn</span>
          </IconLink>
        ) : null}
      </div>
    </article>
  )
}

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-8 pt-32 sm:px-8 sm:pt-40">
      <p className="text-[0.9rem] font-medium text-accent">Index</p>
      <h1 className="mt-3 text-[clamp(2.6rem,7vw,4.75rem)] font-semibold leading-none tracking-[-0.045em]">All projects</h1>
      <p className="mt-5 max-w-2xl text-pretty text-[1.1rem] leading-relaxed text-fg-2">
        {caseStudyCount} in-depth case studies, {moreProjects.length} smaller projects and everything else that’s public on GitHub.
      </p>

      <section aria-labelledby="systems-title" className="mt-14">
        <Heading id="systems-title" title="Systems" count={systemCaseStudies.length} />
        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {systemCaseStudies.map((study) => (
            <li key={study.slug} className="min-w-0">
              <CaseCard study={study} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="research-title" className="mt-16">
        <Heading id="research-title" title="Research" count={researchCaseCards.length} />
        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {researchCaseCards.map((study) => (
            <li key={study.slug} className="min-w-0">
              <CaseCard study={study} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="projects-title" className="mt-20">
        <Heading id="projects-title" title="Smaller projects" count={moreProjects.length} />
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {moreProjects.map((project) => (
            <li key={project.name} className="min-w-0">
              <article className="panel flex h-full flex-col p-6">
                <h3 className="text-[1.2rem] font-semibold tracking-[-0.02em]">{project.name}</h3>
                <p className="mt-2 flex-1 text-pretty text-[0.95rem] leading-relaxed text-fg-2">{project.oneLiner}</p>
                {project.metric ? (
                  <div className="mt-4 rounded-card bg-surface-2 p-4">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-[1.4rem] font-semibold leading-none tracking-[-0.03em]">{project.metric.value}</span>
                      <span className="text-[0.85rem] text-fg-2">{project.metric.label}</span>
                    </p>
                    <Evidence context={project.metric.context} sources={[project.metric.source]} className="mt-2" />
                  </div>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <Chip key={tech}>{tech}</Chip>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <IconLink href={project.href} icon="github">
                    Code
                    <span className="sr-only"> for {project.name} on GitHub</span>
                  </IconLink>
                  {project.demo ? (
                    <Ext href={project.demo} className="text-[0.85rem] font-medium text-accent">
                      Live demo
                      <span className="sr-only"> of {project.name}</span>
                    </Ext>
                  ) : null}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {otherRepos.length ? (
        <section aria-labelledby="repos-title" className="mt-20">
          <Heading id="repos-title" title="More on GitHub" count={otherRepos.length} />
          <ul className="mt-6 divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
            {otherRepos.map((repo) => (
              <li key={repo.name}>
                <Ext
                  href={repo.href}
                  className="flex w-full flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-surface-2"
                >
                  <span className="font-semibold">{repo.name}</span>
                  {repo.description ? <span className="min-w-0 flex-1 text-[0.9rem] text-fg-2">{repo.description}</span> : null}
                  {repo.language ? <span className="text-[0.8rem] text-fg-3">{repo.language}</span> : null}
                </Ext>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
