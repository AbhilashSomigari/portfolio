import { ogCard, OG_SIZE } from '@/lib/og/card'
import { profile } from '@/content/profile'

export const alt = 'Abhilash Reddy Somigari, AI/ML Engineer'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogCard({
    eyebrow: profile.role,
    title: 'Abhilash Reddy Somigari',
    subtitle: profile.headline,
    footer: profile.disciplines.join(' · '),
  })
}
