import { notFound } from 'next/navigation'
import { caseStudies, getCaseStudy } from '@/content/case-studies'
import { CaseStudyArticle } from '@/components/case-study/CaseStudyArticle'
import { GraphDiagram } from '@/designs/latent/GraphDiagram'

export const dynamicParams = false
export const generateStaticParams = () => caseStudies.map((study) => ({ slug: study.slug }))

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const study = getCaseStudy((await params).slug)
  if (!study) notFound()
  return (
    <CaseStudyArticle
      study={study}
      basePath="/a"
      architecture={<GraphDiagram diagram={study.architecture.diagram} figure={1} />}
    />
  )
}
