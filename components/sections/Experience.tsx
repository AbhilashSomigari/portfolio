import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { experience } from '@/content/experience'
import { getCaseStudy } from '@/content/case-studies'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import { TagList } from '@/components/ui/Tag'

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="py-14 md:py-20">
      <Container>
        <SectionHeading id="experience-title" index="03" eyebrow="Experience" title="Research, teaching and industry" />
        <ol className="relative">
          {experience.map((role) => {
            const study = role.caseStudy ? getCaseStudy(role.caseStudy) : undefined
            return (
              <Reveal as="li" key={`${role.organization}-${role.role}`} className="grid gap-4 border-t hairline py-8 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-3">
                  <p className="font-mono text-xs text-text-tertiary">
                    <time>{role.start}</time> – <time>{role.end}</time>
                  </p>
                  <p className="mt-1 text-xs text-text-tertiary">{role.location}</p>
                </div>
                <div className="md:col-span-9">
                  <h3 className="text-lg font-medium text-text">
                    {role.role}
                    <span className="text-text-secondary"> · {role.organization}</span>
                  </h3>
                  <ul className="mt-3 max-w-3xl space-y-2 text-[0.95rem] leading-relaxed text-text-secondary">
                    {role.bullets.map((bullet) => (
                      <li key={bullet} className="relative pl-5">
                        <span className="absolute left-0 top-[0.7em] h-px w-2.5 bg-text-tertiary" aria-hidden="true" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <TagList items={role.tech} label={`${role.role} technologies`} />
                    {study ? (
                      <Link
                        href={`/work/${study.slug}`}
                        className="group inline-flex items-center gap-1.5 text-sm text-accent"
                      >
                        Case study: {study.title}
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </div>
              </Reveal>
            )
          })}
        </ol>
      </Container>
    </section>
  )
}
