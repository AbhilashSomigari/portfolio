import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/site'
import { mainProjects, person } from '../shared/data'
import { ContactLinks, Evidence } from '../shared/ui'
import { GoesFrame, GoesMae, GraderGates } from '../shared/figures'
import {
  AboutBlock,
  ContactBlock,
  ExperienceList,
  Footer,
  MoreProjectsList,
  ResearchGrid,
  Section,
  SectionHeading,
  SkillsGrid,
} from '../shared/sections'
import { StreamText } from './StreamText'
import { AgentGraphMini } from './AgentGraphMini'
import { FwcTile } from './FwcTile'

const project = (slug: string) => mainProjects.find((p) => p.slug === slug)!

function Tile({ slug, base, className, children }: { slug: string; base: string; className?: string; children: ReactNode }) {
  const p = project(slug)
  return (
    <li
      className={cn(
        'group relative flex flex-col gap-5 rounded-p-lg border border-p-line bg-p-surface p-5 transition-[box-shadow,border-color] hover:border-p-line-strong hover:shadow-[0_18px_50px_-24px_rgba(0,0,0,0.25)] sm:p-6',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-p-mono text-[0.68rem] text-p-text-3">{p.kicker}</p>
          <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-p-text">
            <a href={`${base}/work/${p.slug}`} className="after:absolute after:inset-0 after:rounded-p-lg">
              {p.title}
            </a>
          </h3>
        </div>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-p-line text-p-text-3 transition-colors group-hover:border-p-accent group-hover:bg-p-accent group-hover:text-p-accent-ink">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="-mt-2 text-[0.95rem] leading-relaxed text-p-text-2">{p.oneLiner}</p>
      <div className="flex flex-1 flex-col justify-center">{children}</div>
      <div className="relative z-10 flex items-end gap-4 border-t border-p-line pt-4">
        <p className="whitespace-nowrap text-4xl font-semibold tracking-[-0.04em] text-p-text">{p.metric.value}</p>
        <div className="min-w-0 pb-0.5">
          <p className="text-[0.8rem] leading-snug text-p-text-2">{p.metric.label}</p>
          <Evidence metric={p.metric} className="mt-1" />
        </div>
      </div>
    </li>
  )
}

export function BentoHome({ base }: { base: string }) {
  return (
    <>
      <section aria-labelledby="hero-title" className="mx-auto max-w-6xl px-5 pb-10 pt-32 sm:px-8 lg:pt-40">
        <p className="inline-flex items-center gap-2 rounded-full border border-p-line bg-p-surface px-3 py-1 text-[0.8rem] text-p-text-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-p-good opacity-50 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-p-good" />
          </span>
          {person.availability}
        </p>
        <h1 id="hero-title" className="mt-7 text-[clamp(2.8rem,7.5vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-p-text">
          {person.name}
        </h1>
        <p className="mt-6 max-w-3xl text-[clamp(1.4rem,2.8vw,2.1rem)] font-medium leading-tight tracking-[-0.025em] text-p-text-2 text-balance">
          <StreamText text={person.headline} />
        </p>
        <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl leading-relaxed text-p-text-2">
            <span className="font-medium text-p-text">{person.role}</span> · {person.credential}. {person.intro}
          </p>
          <ContactLinks
            className="flex shrink-0 flex-wrap gap-2"
            itemClassName="inline-flex items-center gap-2 rounded-full border border-p-line bg-p-surface px-4 py-2 text-sm font-medium text-p-text shadow-[0_1px_0_rgba(0,0,0,0.03)] transition-colors hover:border-p-line-strong [li:first-child>&]:border-p-accent [li:first-child>&]:bg-p-accent [li:first-child>&]:text-p-accent-ink"
          />
        </div>
      </section>

      <section id="work" aria-labelledby="work-title" className="scroll-mt-24 pb-16 pt-6 md:pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 id="work-title" className="sr-only">
            Main projects
          </h2>
          <ul className="grid gap-4 lg:grid-cols-12">
            <Tile slug="rootline" base={base} className="lg:col-span-7">
              <div className="rounded-p border border-p-line bg-p-bg px-3 py-4">
                <AgentGraphMini className="h-auto w-full" />
              </div>
            </Tile>
            <Tile slug="evalforge" base={base} className="lg:col-span-5">
              <div className="rounded-p border border-p-line bg-p-bg p-4">
                <GraderGates />
              </div>
            </Tile>
            <Tile slug="fast-when-certain" base={base} className="lg:col-span-5">
              <FwcTile />
            </Tile>
            <Tile slug="goes-cloud-forecasting" base={base} className="lg:col-span-7">
              <div className="grid items-center gap-4 rounded-p border border-p-line bg-p-bg p-4 sm:grid-cols-[13rem_1fr]">
                <GoesFrame className="aspect-[13/5] sm:aspect-[13/9]" />
                <GoesMae />
              </div>
            </Tile>
          </ul>
        </div>
      </section>

      <Section id="experience">
        <SectionHeading id="experience" index={2} variant="bento" title="Experience" />
        <ExperienceList base={base} variant="bento" />
      </Section>

      <Section id="research">
        <SectionHeading
          id="research"
          index={3}
          variant="bento"
          title="Research"
          lead="Graduate research at West Virginia University: making detectors explain themselves, measuring surgical video, and evaluating agents honestly."
        />
        <ResearchGrid base={base} />
      </Section>

      <Section id="projects">
        <SectionHeading id="projects" index={4} variant="bento" title="More projects" />
        <MoreProjectsList />
      </Section>

      <Section id="skills">
        <SectionHeading id="skills" index={5} variant="bento" title="Skills" />
        <SkillsGrid chipClassName="rounded-full bg-p-surface" />
      </Section>

      <Section id="about">
        <SectionHeading id="about" index={6} variant="bento" title="About" />
        <AboutBlock />
      </Section>

      <Section id="contact" className="pb-10">
        <SectionHeading id="contact" index={7} variant="bento" title="Contact" />
        <ContactBlock variant="bento" />
      </Section>
      <Footer />
    </>
  )
}
