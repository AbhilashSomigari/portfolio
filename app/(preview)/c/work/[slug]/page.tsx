import { notFound } from 'next/navigation'
import { caseStudies, getCaseStudy } from '@/content/case-studies'
import { CaseStudyArticle } from '@/components/case-study/CaseStudyArticle'
import { SchematicDiagram } from '@/designs/sensor/SchematicDiagram'

export const dynamicParams = false
export const generateStaticParams = () => caseStudies.map((study) => ({ slug: study.slug }))

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const study = getCaseStudy((await params).slug)
  if (!study) notFound()
  return (
    <CaseStudyArticle
      study={study}
      basePath="/c"
      architecture={<SchematicDiagram diagram={study.architecture.diagram} figure={1} />}
    />
  )
}
