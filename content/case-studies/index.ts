import type { CaseStudy } from '../types.ts'
import { rootline } from './rootline.ts'
import { evalforge } from './evalforge.ts'
import { fastWhenCertain } from './fast-when-certain.ts'
import { explainableDetection } from './explainable-detection.ts'
import { goesCloudForecasting } from './goes-cloud-forecasting.ts'
import { surgicalVideoAnalysis } from './surgical-video-analysis.ts'
import { gridFaultAttackDiagnosis } from './grid-fault-attack-diagnosis.ts'

/** Display order: the four main projects first, then research. */
export const caseStudies: CaseStudy[] = [
  rootline,
  evalforge,
  fastWhenCertain,
  goesCloudForecasting,
  explainableDetection,
  surgicalVideoAnalysis,
  gridFaultAttackDiagnosis,
]

/** Main projects, shown first on the home page. */
export const featured: CaseStudy[] = [rootline, evalforge, fastWhenCertain, goesCloudForecasting]

/** Case studies presented under Research rather than as main projects. */
export const researchCaseStudies: CaseStudy[] = [explainableDetection, surgicalVideoAnalysis, gridFaultAttackDiagnosis]

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((study) => study.slug === slug)
}

/** The case study after `slug`, wrapping around, for the "next" footer. */
export function nextCaseStudy(slug: string): CaseStudy {
  const index = caseStudies.findIndex((study) => study.slug === slug)
  return caseStudies[(index + 1) % caseStudies.length]
}

/** The case study before `slug`, wrapping around. */
export function previousCaseStudy(slug: string): CaseStudy {
  const index = caseStudies.findIndex((study) => study.slug === slug)
  return caseStudies[(index - 1 + caseStudies.length) % caseStudies.length]
}

/** Rough reading time of a case study's body text, in minutes. */
export function readingMinutes(study: CaseStudy): number {
  const text = [
    ...study.problem,
    study.architecture.intro,
    ...study.decisions.flatMap((d) => [d.title, d.choice, d.why, d.tradeoff]),
    ...study.challenges.flatMap((c) => [c.title, c.problem, c.fix]),
    ...study.evaluation.method,
    ...study.evaluation.caveats,
    ...study.results,
    ...study.next,
  ].join(' ')
  return Math.max(1, Math.round(text.split(/\s+/).length / 220))
}
