import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { goesMae, mainProjects, sectionCopy } from '@/lib/portfolio'
import { Evidence, IconLink } from '@/components/ui/Evidence'
import { AgentGraphMini } from '@/components/visuals/AgentGraphMini'
import { EvalPipeline } from '@/components/visuals/EvalPipeline'
import { FwcTile } from '@/components/visuals/FwcTile'
import { ForecastStrip } from '@/components/visuals/ForecastStrip'
import { cn } from '@/lib/site'
import { Section } from './Section'

const VISUALS: Record<string, ReactNode> = {
  rootline: (
    <div className="flex h-full min-h-56 flex-col justify-center rounded-card border border-line bg-bg p-4">
      <AgentGraphMini className="w-full" />
      <p className="mt-2 text-[0.72rem] text-fg-3">Alert → agent → five evidence tools → root cause → human approval</p>
    </div>
  ),
  evalforge: <EvalPipeline />,
  'fast-when-certain': <FwcTile />,
  'goes-cloud-forecasting': <ForecastStrip mae={goesMae} />,
}

// 12-column bento: wide, narrow / narrow, wide.
const SPANS = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7']

export function Work() {
  return (
    <Section
      id="work"
      index={1}
      eyebrow={sectionCopy.work.eyebrow}
      tagline={sectionCopy.work.tagline}
      lead="Four systems I built end to end. Each one is measured against a baseline, and each has a full case study: the problem, the design decisions, what broke and what the numbers say."
      aside={
        <Link href="/work" className="group inline-flex items-center gap-1.5 text-sm font-medium text-fg-2 hover:text-fg">
          All projects
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      }
    >
      <ul className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {mainProjects.map((project, i) => (
          <li key={project.slug} className={cn('min-w-0', SPANS[i])}>
            <article className="panel flex h-full flex-col p-4 transition-colors hover:border-line-strong sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="label">{project.kicker}</p>
                <span className="text-[0.75rem] font-medium tabular-nums text-fg-3">0{i + 1}</span>
              </div>
              <h3 className="mt-2 text-[1.6rem] font-semibold leading-tight tracking-[-0.03em]">
                <Link href={`/work/${project.slug}`} className="hover:text-accent">
                  {project.title}
                </Link>
              </h3>
              <p className="mt-2 text-pretty text-[0.95rem] leading-relaxed text-fg-2">{project.oneLiner}</p>

              <div className="mt-5 flex flex-1 flex-col justify-center">{VISUALS[project.slug]}</div>

              <div className="mt-5 flex flex-wrap items-start gap-x-4 gap-y-2 border-t border-line pt-4">
                <p className="text-[2rem] font-semibold leading-none tracking-[-0.04em] tabular-nums">{project.metric.value}</p>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-[0.85rem] leading-snug text-fg-2">{project.metric.label}</p>
                  <Evidence context={project.metric.context} sources={[project.metric.source]} className="mt-1.5" />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href={`/work/${project.slug}`}
                  className="group inline-flex items-center gap-1.5 rounded-full bg-fg px-3.5 py-1.5 text-[0.8rem] font-medium text-bg transition-opacity hover:opacity-85"
                >
                  Case study
                  <span className="sr-only">: {project.title}</span>
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                {project.repoUrl ? (
                  <IconLink href={project.repoUrl} icon="github">
                    Code
                    <span className="sr-only"> for {project.title} on GitHub</span>
                  </IconLink>
                ) : null}
                {project.linkedinPost ? (
                  <IconLink href={project.linkedinPost} icon="linkedin">
                    Post
                    <span className="sr-only"> about {project.title} on LinkedIn</span>
                  </IconLink>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}
