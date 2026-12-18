import type { MetadataRoute } from 'next'
import { caseStudies } from '@/content/case-studies'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/work`, changeFrequency: 'monthly', priority: 0.8 },
    ...caseStudies.map((study) => ({
      url: `${SITE_URL}/work/${study.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
  ]
}
