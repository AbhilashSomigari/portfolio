import type { CaseStudy } from '../types.ts'
import { rootline } from './rootline.ts'
import { evalforge } from './evalforge.ts'
import { fastWhenCertain } from './fast-when-certain.ts'
import { explainableDetection } from './explainable-detection.ts'
import { goesCloudForecasting } from './goes-cloud-forecasting.ts'

/** Display order: the four main projects first, then research. */
export const caseStudies: CaseStudy[] = [
  rootline,
  evalforge,
  fastWhenCertain,
  goesCloudForecasting,
  explainableDetection,
]

/** Main projects, shown first on the home page. */
export const featured: CaseStudy[] = [rootline, evalforge, fastWhenCertain, goesCloudForecasting]

/** Case studies presented under Research rather than as main projects. */
export const researchCaseStudies: CaseStudy[] = [explainableDetection]

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((study) => study.slug === slug)
}

/** The case study after `slug`, wrapping around, for the "next" footer. */
export function nextCaseStudy(slug: string): CaseStudy {
  const index = caseStudies.findIndex((study) => study.slug === slug)
  return caseStudies[(index + 1) % caseStudies.length]
}
