import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { caseStudies, getCaseStudy } from '@/content/case-studies'
import { links } from '@/content/links'
import { CaseStudyArticle } from '@/components/case-study/CaseStudyArticle'

export const dynamicParams = false

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = getCaseStudy((await params).slug)
  if (!study) return {}
  const url = `/work/${study.slug}`
  return {
    title: `${study.title}: case study`,
    description: study.oneLiner,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: `${study.title} · ${links.shortName}`, description: study.oneLiner, url },
    twitter: { card: 'summary_large_image', title: `${study.title} · ${links.shortName}`, description: study.oneLiner },
  }
}

export default async function CaseStudyPage({ params }: Props) {
  const study = getCaseStudy((await params).slug)
  if (!study) notFound()
  return <CaseStudyArticle study={study} />
}
