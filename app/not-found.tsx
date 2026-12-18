import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteShell } from '@/components/layout/SiteShell'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <SiteShell>
      <section aria-labelledby="nf-title" className="mx-auto max-w-6xl px-5 pb-16 pt-40 sm:px-8 sm:pt-48">
        <p className="text-[0.9rem] font-medium text-accent">404</p>
        <h1 id="nf-title" className="mt-3 text-[clamp(2.6rem,7vw,4.75rem)] font-semibold leading-none tracking-[-0.045em]">
          No evidence for that page.
        </h1>
        <p className="mt-5 max-w-lg text-[1.1rem] leading-relaxed text-fg-2">
          The link may be old or mistyped. The case studies and everything else are one click away.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/" className="inline-flex h-10 items-center rounded-full bg-fg px-5 text-sm font-medium text-bg hover:opacity-85">
            Home
          </Link>
          <Link
            href="/work"
            className="inline-flex h-10 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium hover:border-line-strong hover:bg-surface-2"
          >
            All projects
          </Link>
        </div>
      </section>
    </SiteShell>
  )
}
