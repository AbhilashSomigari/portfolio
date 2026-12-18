import type { CaseStudy } from '../types.ts'
import { rootline } from './rootline.ts'
import { evalforge } from './evalforge.ts'
import { fastWhenCertain } from './fast-when-certain.ts'
import { explainableDetection } from './explainable-detection.ts'
import { goesCloudForecasting } from './goes-cloud-forecasting.ts'

/** Display order. The first entry is the featured case study on the home page. */
export const caseStudies: CaseStudy[] = [
  rootline,
  evalforge,
  fastWhenCertain,
  explainableDetection,
  goesCloudForecasting,
]

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((study) => study.slug === slug)
}

/** The case study after `slug`, wrapping around, for the "next" footer. */
export function nextCaseStudy(slug: string): CaseStudy {
  const index = caseStudies.findIndex((study) => study.slug === slug)
  return caseStudies[(index + 1) % caseStudies.length]
}
