import { ArrowUpRight } from 'lucide-react'
import { mainProjects, person } from '../shared/data'
import { ContactLinks, Evidence } from '../shared/ui'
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
import { AgentRun } from './AgentRun'
import { CountUp } from './CountUp'

export function ConsoleHome({ base }: { base: string }) {
  return (
    <>
      <section aria-labelledby="hero-title" className="relative border-b border-p-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--p-line)_1px,transparent_1px),linear-gradient(90deg,var(--p-line)_1px,transparent_1px)] bg-[size:48px_48px] opacity-40 [mask-image:linear-gradient(180deg,black,transparent_85%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-28 sm:px-8 lg:min-h-[100svh] lg:grid-cols-[1fr_1.05fr] lg:pb-20 lg:pt-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-p border border-p-line bg-p-surface px-2.5 py-1 font-p-mono text-[0.7rem] text-p-text-2">
              <span className="size-1.5 rounded-full bg-p-good" aria-hidden="true" />
              {person.availability}
            </p>
            <h1 id="hero-title" className="mt-6 font-p-display text-[clamp(2.6rem,6vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-p-text">
              {person.name}
            </h1>
            <p className="mt-3 font-p-mono text-sm text-p-accent">
              {person.role} <span className="text-p-text-3">·</span> <span className="text-p-text-2">{person.credential}</span>
            </p>
            <p className="mt-7 max-w-xl text-xl leading-snug text-p-text text-balance">{person.headline}</p>
            <p className="mt-4 max-w-lg leading-relaxed text-p-text-2">{person.intro}</p>
            <ContactLinks
              className="mt-8 flex flex-wrap gap-2"
              itemClassName="inline-flex items-center gap-2 rounded-p border border-p-line-strong bg-p-surface px-3.5 py-2 font-p-mono text-[0.8rem] text-p-text transition-colors hover:border-p-accent hover:text-p-accent [li:first-child>&]:border-p-accent [li:first-child>&]:bg-p-accent [li:first-child>&]:text-p-accent-ink [li:first-child>&]:hover:text-p-accent-ink"
            />
          </div>
          <AgentRun />
        </div>
      </section>

      <Section id="work">
        <SectionHeading
          id="work"
          index={1}
          variant="console"
          title="Main projects"
          lead="Each project ships with the harness that grades it. Every number links to the file it came from."
        />
        <ul className="grid gap-4 md:grid-cols-2">
          {mainProjects.map((project) => (
            <li key={project.slug} className="group relative flex flex-col overflow-hidden rounded-p-lg border border-p-line bg-p-surface transition-colors hover:border-p-line-strong">
              <div className="flex items-center gap-3 border-b border-p-line px-5 py-2.5 font-p-mono text-[0.7rem]">
                <span className="text-p-good">✓ passed</span>
                <span className="text-p-text-3">run/{project.slug}</span>
                <span className="ml-auto text-p-text-3">{project.period}</span>
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="font-p-mono text-[0.7rem] text-p-text-3">{project.kicker}</p>
                <h3 className="mt-2 font-p-display text-2xl font-semibold tracking-tight text-p-text">
                  <a href={`${base}/work/${project.slug}`} className="after:absolute after:inset-0">
                    {project.title}
                  </a>
                </h3>
                <p className="mt-2 flex-1 leading-relaxed text-p-text-2">{project.oneLiner}</p>
                <div className="relative z-10 mt-6 grid grid-cols-[auto_1fr] items-end gap-x-5 rounded-p border border-p-line bg-p-bg px-4 py-3">
                  <CountUp value={project.metric.value} className="font-p-mono text-3xl font-semibold tabular-nums text-p-accent sm:text-4xl" />
                  <p className="pb-1 text-[0.82rem] leading-snug text-p-text-2">{project.metric.label}</p>
                  <Evidence metric={project.metric} className="col-span-2 mt-2" />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <p className="min-w-0 truncate font-p-mono text-[0.68rem] text-p-text-3">{project.stack.join(' · ')}</p>
                  <ArrowUpRight className="size-5 shrink-0 text-p-text-3 transition-colors group-hover:text-p-accent" aria-hidden="true" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="experience" className="border-t border-p-line">
        <SectionHeading id="experience" index={2} variant="console" title="Experience" />
        <ExperienceList base={base} variant="console" />
      </Section>

      <Section id="research" className="border-t border-p-line">
        <SectionHeading
          id="research"
          index={3}
          variant="console"
          title="Research"
          lead="Graduate research at West Virginia University: making detectors explain themselves, measuring surgical video, and evaluating agents honestly."
        />
        <ResearchGrid base={base} />
      </Section>

      <Section id="projects" className="border-t border-p-line">
        <SectionHeading id="projects" index={4} variant="console" title="More projects" />
        <MoreProjectsList />
      </Section>

      <Section id="skills" className="border-t border-p-line">
        <SectionHeading id="skills" index={5} variant="console" title="Skills" />
        <SkillsGrid chipClassName="font-p-mono text-[0.74rem] bg-p-surface" />
      </Section>

      <Section id="about" className="border-t border-p-line">
        <SectionHeading id="about" index={6} variant="console" title="About" />
        <AboutBlock />
      </Section>

      <Section id="contact" className="border-t border-p-line pb-10">
        <SectionHeading id="contact" index={7} variant="console" title="Contact" />
        <ContactBlock variant="console" />
      </Section>
      <Footer />
    </>
  )
}
