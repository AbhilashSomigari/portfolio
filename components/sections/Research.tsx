import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { researchThemes, researchNote } from '@/content/research'
import { getCaseStudy } from '@/content/case-studies'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'

export function Research() {
  return (
    <section id="research" aria-labelledby="research-title" className="py-14 md:py-20">
      <Container>
        <SectionHeading
          id="research-title"
          index="04"
          eyebrow="Research"
          title="Questions I keep returning to"
          description={researchNote}
        />
        <ul className="grid gap-5 md:grid-cols-2">
          {researchThemes.map((theme, index) => {
            const study = theme.caseStudy ? getCaseStudy(theme.caseStudy) : undefined
            return (
              <Reveal as="li" key={theme.title} delay={(index % 2) * 0.05}>
                <article className="card relative flex h-full flex-col rounded-2xl p-6" aria-labelledby={`research-${index}`}>
                  <p className="font-mono text-[0.7rem] text-text-tertiary">R{index + 1}</p>
                  <h3 id={`research-${index}`} className="font-display mt-2 text-2xl text-text">
                    {theme.title}
                  </h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-text-secondary">{theme.description}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                    <p className="font-mono text-[0.7rem] text-text-tertiary">{theme.tags.join(' · ')}</p>
                    {study ? (
                      <Link href={`/work/${study.slug}`} className="inline-flex items-center gap-1 text-sm text-accent">
                        {study.title}
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
