import { ogCard, OG_SIZE } from '@/lib/og/card'
import { caseStudies, getCaseStudy } from '@/content/case-studies'

export const alt = 'Case study by Abhilash Reddy Somigari'
export const size = OG_SIZE
export const contentType = 'image/png'

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const study = getCaseStudy((await params).slug)
  if (!study) throw new Error('Unknown case study')
  const lead = study.metrics[0]
  return ogCard({
    eyebrow: `Case study · ${study.kicker}`,
    title: study.title,
    subtitle: study.oneLiner,
    footer: `${lead.value} ${lead.label}`.slice(0, 80),
  })
}
