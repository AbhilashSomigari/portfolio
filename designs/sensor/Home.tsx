import { ArrowRight } from 'lucide-react'
import { mainProjects } from '../shared/data'
import { Evidence } from '../shared/ui'
import { GoesFrame, GoesMae, GraderGates, LapTicks, RootlineBars } from '../shared/figures'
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
import { SensorHero } from './SensorHero'

function ProjectFigure({ slug }: { slug: string }) {
  if (slug === 'rootline') return <RootlineBars />
  if (slug === 'evalforge') return <GraderGates />
  if (slug === 'fast-when-certain') return <LapTicks />
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[6.5rem_1fr]">
      <GoesFrame className="aspect-[13/5] sm:aspect-[13/9]" />
      <GoesMae />
    </div>
  )
}

export function SensorHome({ base }: { base: string }) {
  return (
    <>
      <SensorHero base={base} />

      <Section id="work">
        <SectionHeading
          id="work"
          index={1}
          variant="schematic"
          title="Main projects"
          lead="Four systems, each measured against a baseline. The figures are drawn from the results files; select Source under any number to see where it comes from."
        />
        <ul className="grid border-l border-t border-p-line-strong md:grid-cols-2">
          {mainProjects.map((project, i) => (
            <li key={project.slug} className="group relative flex flex-col border-b border-r border-p-line-strong bg-p-surface p-6 transition-colors hover:bg-p-bg sm:p-8">
              <div className="flex items-baseline justify-between gap-4 font-p-mono text-[0.66rem] uppercase tracking-[0.14em] text-p-text-3">
                <span>
                  <span className="text-p-accent">1.{i + 1}</span> · {project.kicker}
                </span>
                <span className="normal-case tracking-normal">{project.period}</span>
              </div>
              <h3 className="mt-5 font-p-display text-[2rem] font-bold leading-none tracking-[-0.03em] text-p-text">
                <a href={`${base}/work/${project.slug}`} className="after:absolute after:inset-0">
                  {project.title}
                </a>
              </h3>
              <p className="mt-3 flex-1 leading-relaxed text-p-text-2">{project.oneLiner}</p>
              <div className="mt-6 rounded-p border border-p-line bg-p-bg p-4">
                <ProjectFigure slug={project.slug} />
              </div>
              <div className="relative z-10 mt-5 flex items-end justify-between gap-6">
                <div className="min-w-0">
                  <p className="font-p-display text-[2.4rem] font-bold leading-none tracking-[-0.03em] text-p-text">{project.metric.value}</p>
                  <p className="mt-1.5 text-sm text-p-text-2">{project.metric.label}</p>
                  <Evidence metric={project.metric} className="mt-2" />
                </div>
                <ArrowRight className="size-5 shrink-0 text-p-text-3 transition-transform group-hover:translate-x-1 group-hover:text-p-accent" aria-hidden="true" />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="experience" className="border-t border-p-line">
        <SectionHeading id="experience" index={2} variant="schematic" title="Experience" />
        <ExperienceList base={base} variant="schematic" />
      </Section>

      <Section id="research" className="border-t border-p-line">
        <SectionHeading
          id="research"
          index={3}
          variant="schematic"
          title="Research"
          lead="Graduate research at West Virginia University: making detectors explain themselves, measuring surgical video, and evaluating agents honestly."
        />
        <ResearchGrid base={base} />
      </Section>

      <Section id="projects" className="border-t border-p-line">
        <SectionHeading id="projects" index={4} variant="schematic" title="More projects" />
        <MoreProjectsList />
      </Section>

      <Section id="skills" className="border-t border-p-line">
        <SectionHeading id="skills" index={5} variant="schematic" title="Skills" />
        <SkillsGrid chipClassName="bg-p-surface" />
      </Section>

      <Section id="about" className="border-t border-p-line">
        <SectionHeading id="about" index={6} variant="schematic" title="About" />
        <AboutBlock />
      </Section>

      <Section id="contact" className="border-t border-p-line pb-10">
        <SectionHeading id="contact" index={7} variant="schematic" title="Contact" />
        <ContactBlock variant="schematic" />
      </Section>
      <Footer />
    </>
  )
}
