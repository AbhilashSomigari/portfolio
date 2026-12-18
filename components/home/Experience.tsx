import Link from 'next/link'
import { ArrowRight, MapPin, Plus } from 'lucide-react'
import { roles, sectionCopy } from '@/lib/portfolio'
import { InView } from '@/components/visuals/InView'
import { Chip, Section } from './Section'

/** A timeline where each role leads with its headline result. */
export function Experience() {
  return (
    <Section
      id="experience"
      index={2}
      eyebrow={sectionCopy.experience.eyebrow}
      tagline={sectionCopy.experience.tagline}
      lead="Graduate research, teaching and an industry internship, from 2024 to now. Every result below is from my résumé."
    >
      <InView className="relative">
        {/* The rail draws itself down the page the first time it scrolls in. */}
        <div className="absolute bottom-6 left-[7px] top-3 w-px bg-line md:left-[10.5rem]" aria-hidden="true">
          <div className="rail h-full w-full bg-gradient-to-b from-accent via-accent to-transparent" />
        </div>
        <ol className="space-y-6">
          {roles.map((role, i) => (
            <li key={role.role + role.start} className="relative grid gap-3 pl-8 md:grid-cols-[10.5rem_1fr] md:gap-0 md:pl-0">
              <span
                className="absolute left-0 top-3 grid size-[15px] place-items-center rounded-full border border-accent bg-bg md:left-[calc(10.5rem-7px)]"
                aria-hidden="true"
              >
                <span className="size-[7px] rounded-full bg-accent" />
              </span>
              <div className="md:pr-10 md:pt-1.5 md:text-right">
                <p className="text-[1.75rem] font-semibold leading-none tracking-[-0.04em] tabular-nums">{role.year}</p>
                <p className="mt-1 text-[0.8rem] text-fg-3">
                  {role.start} – {role.end}
                </p>
              </div>
              <article className="rise panel p-5 sm:p-7 md:ml-8" style={{ transitionDelay: `${i * 90}ms` }}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  {role.impact ? (
                    <p className="flex items-baseline gap-3">
                      <span className="text-[2.6rem] font-semibold leading-none tracking-[-0.045em] text-accent tabular-nums">
                        {role.impact.value}
                      </span>
                      <span className="max-w-[14rem] text-[0.9rem] leading-snug text-fg-2">{role.impact.label}</span>
                    </p>
                  ) : null}
                  {i === 0 ? <Chip tone="accent">Most recent</Chip> : null}
                </div>
                <h3 className="mt-5 text-[1.25rem] font-semibold tracking-[-0.02em]">{role.role}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9rem] text-fg-2">
                  <span className="font-medium text-fg">{role.organization}</span>
                  <span className="inline-flex items-center gap-1 text-fg-3">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {role.location}
                  </span>
                </p>
                <p className="mt-4 max-w-[68ch] text-pretty text-[0.98rem] leading-relaxed text-fg-2">{role.summary}</p>
                {role.detail.length ? (
                  <details className="group/more details-reset mt-3">
                    <summary className="inline-flex cursor-pointer items-center gap-1.5 text-[0.85rem] font-medium text-fg hover:text-accent">
                      <Plus className="size-3.5 transition-transform group-open/more:rotate-45" aria-hidden="true" />
                      {role.detail.length} more {role.detail.length === 1 ? 'result' : 'results'}
                    </summary>
                    <ul className="mt-3 space-y-2 border-l border-line pl-4">
                      {role.detail.map((bullet) => (
                        <li key={bullet} className="max-w-[66ch] text-[0.93rem] leading-relaxed text-fg-2">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {role.tech.map((tech) => (
                    <Chip key={tech}>{tech}</Chip>
                  ))}
                  {role.caseStudies.length > 0 ? (
                    <span className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1">
                      {role.caseStudies.map((study) => (
                        <Link
                          key={study.slug}
                          href={`/work/${study.slug}`}
                          className="group inline-flex items-center gap-1 text-[0.85rem] font-medium text-accent"
                        >
                          {study.title}
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                      ))}
                    </span>
                  ) : null}
                </div>
              </article>
            </li>
          ))}
        </ol>
      </InView>
    </Section>
  )
}
