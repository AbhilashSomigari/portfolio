import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Geist, Geist_Mono, Newsreader } from 'next/font/google'
import { links } from '@/content/links'
import { profile } from '@/content/profile'
import { caseStudies } from '@/content/case-studies'
import { SITE_URL } from '@/lib/site'
import { THEME_COLORS, THEME_INIT_SCRIPT } from '@/lib/theme'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { CommandPalette } from '@/components/layout/CommandPalette'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })
// Mono stays preloaded: swapping it in late re-wraps labels (measured CLS 0.2).
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' })
// Display type only uses 400; static cuts are less than half the variable file.
const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
})

const title = `${links.name} · AI/ML Engineer`
const description =
  'AI/ML engineer building agentic LLM systems and the evaluation, guardrails and infrastructure that make them trustworthy. Case studies: Rootline, EvalForge, Fast When Certain, explainable detection, GOES-16 forecasting. M.S. Computer Science, West Virginia University.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s · ${links.shortName}` },
  description,
  applicationName: links.name,
  authors: [{ name: links.name, url: SITE_URL }],
  creator: links.name,
  keywords: [
    'AI engineer',
    'ML engineer',
    'agentic AI',
    'LLM evaluation',
    'LangGraph',
    'RAG',
    'explainable AI',
    'computer vision',
    'robotics',
    links.name,
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    siteName: links.name,
    title,
    description,
    url: '/',
    locale: 'en_US',
    firstName: 'Abhilash Reddy',
    lastName: 'Somigari',
  },
  twitter: { card: 'summary_large_image', title, description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: THEME_COLORS.dark,
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
}

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: links.name,
  alternateName: links.shortName,
  url: SITE_URL,
  image: `${SITE_URL}/profile.jpg`,
  jobTitle: profile.role,
  description: profile.headline,
  email: `mailto:${links.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Morgantown', addressRegion: 'WV', addressCountry: 'US' },
  sameAs: [links.github, links.linkedin],
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'West Virginia University' },
    { '@type': 'CollegeOrUniversity', name: 'Jawaharlal Nehru Technological University Hyderabad' },
  ],
  knowsAbout: [
    'AI agents',
    'Large language models',
    'LLM evaluation',
    'Retrieval-augmented generation',
    'LangGraph',
    'Machine learning',
    'Computer vision',
    'Explainable AI',
    'Robotics',
    'Backend engineering',
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${newsreader.variable}`}
    >
      <head>
        {/* Sets data-theme before first paint (stored choice, else OS). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-text px-4 py-2 text-sm text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter />
          <CommandPalette
            caseStudies={caseStudies.map((study) => ({
              slug: study.slug,
              title: study.title,
              kicker: study.kicker,
              keywords: `${study.tags.join(' ')} ${study.stack.join(' ')}`,
            }))}
          />
      </body>
    </html>
  )
}
