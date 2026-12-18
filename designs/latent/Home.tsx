import { ArrowUpRight } from 'lucide-react'
import { mainProjects } from '../shared/data'
import { Evidence } from '../shared/ui'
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
import { LatentHero } from './LatentHero'
import { GlowCard } from './GlowCard'

const HUES = ['var(--p-c1)', 'var(--p-c2)', 'var(--p-c3)', 'var(--p-c4)']

export function LatentHome({ base }: { base: string }) {
  return (
    <>
      <LatentHero base={base} />

      <Section id="work">
        <SectionHeading
          id="work"
          index={1}
          variant="latent"
          title="Main projects"
          lead="Four systems, each with the evaluation that proves it works. Every number opens to show how it was measured."
        />
        <ul className="grid gap-4 md:grid-cols-2">
          {mainProjects.map((project, i) => (
            <li key={project.slug}>
              <GlowCard hue={HUES[i]} className="flex h-full flex-col p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-p-mono text-[0.7rem] text-p-text-3">
                    <span className="mr-2 inline-block size-2 rounded-full align-middle" style={{ background: HUES[i] }} aria-hidden="true" />
                    {project.kicker}
                  </p>
                  <span className="font-p-mono text-[0.7rem] text-p-text-3">{project.period}</span>
                </div>
                <h3 className="mt-6 font-p-display text-3xl font-medium tracking-[-0.03em] text-p-text sm:text-4xl">
                  <a href={`${base}/work/${project.slug}`} className="after:absolute after:inset-0">
                    {project.title}
                  </a>
                </h3>
                <p className="mt-3 flex-1 leading-relaxed text-p-text-2">{project.oneLiner}</p>
                <div className="relative z-10 mt-8 flex items-end justify-between gap-6 border-t border-p-line pt-5">
                  <div className="min-w-0">
                    <p className="font-p-display text-4xl font-medium tracking-[-0.03em]" style={{ color: HUES[i] }}>
                      {project.metric.value}
                    </p>
                    <p className="mt-1 text-sm text-p-text-2">{project.metric.label}</p>
                    <Evidence metric={project.metric} className="mt-2" />
                  </div>
                  <ArrowUpRight className="size-6 shrink-0 text-p-text-3 transition-transform group-hover/glow:-translate-y-0.5 group-hover/glow:translate-x-0.5 group-hover/glow:text-p-text" aria-hidden="true" />
                </div>
                <p className="relative z-10 mt-5 font-p-mono text-[0.68rem] text-p-text-3">{project.stack.join(' · ')}</p>
              </GlowCard>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="experience">
        <SectionHeading id="experience" index={2} variant="latent" title="Experience" />
        <ExperienceList base={base} variant="latent" />
      </Section>

      <Section id="research">
        <SectionHeading
          id="research"
          index={3}
          variant="latent"
          title="Research"
          lead="Graduate research at West Virginia University: making detectors explain themselves, measuring surgical video, and evaluating agents honestly."
        />
        <ResearchGrid base={base} />
      </Section>

      <Section id="projects">
        <SectionHeading id="projects" index={4} variant="latent" title="More projects" />
        <MoreProjectsList />
      </Section>

      <Section id="skills">
        <SectionHeading id="skills" index={5} variant="latent" title="Skills" />
        <SkillsGrid />
      </Section>

      <Section id="about">
        <SectionHeading id="about" index={6} variant="latent" title="About" />
        <AboutBlock />
      </Section>

      <Section id="contact" className="pb-10">
        <SectionHeading id="contact" index={7} variant="latent" title="Contact" />
        <ContactBlock variant="latent" />
      </Section>
      <Footer />
    </>
  )
}
