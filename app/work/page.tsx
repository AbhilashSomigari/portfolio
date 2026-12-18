import type { Metadata } from 'next'
import { caseStudies } from '@/content/case-studies'
import { projects } from '@/content/projects'
import { Container } from '@/components/ui/Container'
import { WorkIndex, type WorkEntry } from '@/components/work/WorkIndex'

export const metadata: Metadata = {
  title: 'All projects',
  description:
    'Case studies and projects in agentic AI, LLM evaluation, robotics, explainable computer vision and spatiotemporal deep learning.',
  alternates: { canonical: '/work' },
}

export default function WorkPage() {
  const entries: WorkEntry[] = [
    ...caseStudies.map<WorkEntry>((study) => ({
      key: study.slug,
      title: study.title,
      summary: study.oneLiner,
      kicker: study.kicker,
      tags: study.tags,
      stack: study.stack.slice(0, 5),
      metric: study.metrics[0],
      href: `/work/${study.slug}`,
      caseStudy: true,
    })),
    ...projects.map<WorkEntry>((project) => ({
      key: project.slug,
      title: project.name,
      summary: project.oneLiner,
      kicker: project.tags.join(' · '),
      tags: project.tags,
      stack: project.stack.slice(0, 5),
      metric: project.results?.[0],
      href: `https://github.com/AbhilashSomigari/${project.repo}`,
      caseStudy: false,
    })),
  ]

  return (
    <section aria-labelledby="work-index-title" className="pb-8 pt-32 sm:pt-36">
      <Container>
        <p className="eyebrow">Index</p>
        <h1 id="work-index-title" className="font-display mt-4 text-[clamp(2.6rem,7vw,4.75rem)] leading-none tracking-[-0.02em] text-text">
          All projects
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-text-secondary">
          {caseStudies.length} in-depth case studies and {projects.length} smaller projects. Filter by area.
        </p>
        <WorkIndex entries={entries} />
      </Container>
    </section>
  )
}
