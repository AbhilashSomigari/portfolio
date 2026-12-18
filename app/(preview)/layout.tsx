import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@/designs/shared/looks.css'

// Redesign previews: never indexed, never in the sitemap.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return children
}
