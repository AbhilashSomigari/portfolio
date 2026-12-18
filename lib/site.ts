// Site-wide configuration. The canonical origin comes from the environment so
// preview deploys and the production domain both produce correct URLs.

const fallback = 'https://abhilashsomigari.vercel.app'

function normalise(url: string | undefined): string {
  const value = (url ?? '').trim().replace(/\/+$/, '')
  if (!value) return fallback
  return value.startsWith('http') ? value : `https://${value}`
}

/** Canonical origin, e.g. https://abhilashsomigari.vercel.app (no trailing slash). */
export const SITE_URL = normalise(
  process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL,
)

/** Home-page sections, in document order. Drives the nav, scroll-spy and ⌘K. */
export const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'research', label: 'Research' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const

export const SECTION_IDS = SECTIONS.map((section) => section.id)

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
