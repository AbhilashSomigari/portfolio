import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { caseStudies } from '@/content/case-studies'
import { projects } from '@/content/projects'
import { links } from '@/content/links'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import { ExternalLink } from '@/components/ui/ExternalLink'
import { CaseStudyCard } from '@/components/work/CaseStudyCard'
import { ProjectCard } from '@/components/work/ProjectCard'
import { RepoList } from '@/components/work/RepoList'

export function Work() {
  const [featured, ...rest] = caseStudies
  return (
    <section id="work" aria-labelledby="work-title" className="py-14 md:py-20">
      <Container>
        <SectionHeading
          id="work-title"
          index="01"
          eyebrow="Work"
          title="Selected case studies"
          description="Each one covers the problem, the architecture, the decisions and trade-offs, what went wrong, and how it was evaluated, with every number linked to its source."
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
          <Reveal className="lg:col-span-2">
            <CaseStudyCard study={featured} featured index={0} />
          </Reveal>
          {rest.map((study, index) => (
            <Reveal key={study.slug} delay={(index % 2) * 0.06}>
              <CaseStudyCard study={study} index={index + 1} />
            </Reveal>
          ))}
        </div>

        <div className="mt-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h3 className="font-display text-2xl text-text sm:text-3xl">More projects</h3>
            <Link href="/work" className="group inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text">
              All projects, filterable
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid gap-5 md:grid-cols-2">
            {projects.map((project) => (
              <Reveal as="li" key={project.slug}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </ul>
        </div>

        <div className="mt-20">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <h3 className="font-display text-2xl text-text sm:text-3xl">Also on GitHub</h3>
            <ExternalLink href={links.github} className="text-sm text-text-secondary hover:text-text">
              @{links.githubHandle}
            </ExternalLink>
          </div>
          <p className="mb-6 max-w-2xl text-sm text-text-secondary">
            Coursework and smaller builds, synced from GitHub at build time.
          </p>
          <RepoList />
        </div>
      </Container>
    </section>
  )
}
