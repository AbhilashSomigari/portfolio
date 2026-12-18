import Link from 'next/link'
import { ArrowUp, MapPin } from 'lucide-react'
import { links, codingProfiles } from '@/content/links'
import { caseStudies } from '@/content/case-studies'
import { SECTIONS } from '@/lib/site'
import { Ext } from '@/components/ui/Evidence'

// Morgantown, WV: marker on the city centre, a box wide enough to show the
// river and campus. OpenStreetMap's own embed, loaded only when scrolled near.
const LAT = 39.6295
const LON = -79.9559
const BBOX = [LON - 0.11, LAT - 0.035, LON + 0.11, LAT + 0.035].map((n) => n.toFixed(4)).join('%2C')
const MAP_EMBED = `https://www.openstreetmap.org/export/embed.html?bbox=${BBOX}&layer=mapnik&marker=${LAT}%2C${LON}`
const MAP_LINK = `https://www.openstreetmap.org/?mlat=${LAT}&mlon=${LON}#map=13/${LAT}/${LON}`

const ELSEWHERE = [{ label: 'GitHub', href: links.github }, { label: 'LinkedIn', href: links.linkedin }, ...codingProfiles]

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-2xl font-semibold tracking-tight">{links.name}</p>
            <p className="mt-2 max-w-sm text-[0.95rem] leading-relaxed text-fg-2">
              AI/ML engineer. Every number on this site links to the README, results file or résumé it came from.
            </p>
            <p className="mt-5">
              <a href={`mailto:${links.email}`} className="link text-[0.95rem] font-medium">
                {links.email.split('@')[0]}
                <wbr />@{links.email.split('@')[1]}
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8 lg:pl-10">
            <nav aria-label="Sections">
              <p className="label mb-3">On this page</p>
              <ul className="space-y-2 text-[0.92rem]">
                {SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a href={`/#${section.id}`} className="text-fg-2 transition-colors hover:text-fg">
                      {section.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link href="/work" className="text-fg-2 transition-colors hover:text-fg">
                    All projects
                  </Link>
                </li>
              </ul>
            </nav>
            <nav aria-label="Case studies">
              <p className="label mb-3">Case studies</p>
              <ul className="space-y-2 text-[0.92rem]">
                {caseStudies.map((study) => (
                  <li key={study.slug}>
                    <Link href={`/work/${study.slug}`} className="text-fg-2 transition-colors hover:text-fg">
                      {study.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Profiles" className="col-span-2 sm:col-span-1">
              <p className="label mb-3">Elsewhere</p>
              <ul className="grid grid-cols-2 gap-2 text-[0.92rem] sm:grid-cols-1">
                {ELSEWHERE.map((profile) => (
                  <li key={profile.label}>
                    <Ext href={profile.href} className="text-fg-2 hover:text-fg">
                      {profile.label}
                    </Ext>
                  </li>
                ))}
                <li>
                  <a href={links.resume} className="text-fg-2 transition-colors hover:text-fg">
                    Résumé (PDF)
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <figure className="mt-12 overflow-hidden rounded-panel border border-line bg-surface-2">
          <iframe
            src={MAP_EMBED}
            title="Map of Morgantown, West Virginia"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="map-frame block h-64 w-full border-0 sm:h-72"
          />
          <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line bg-surface px-4 py-3 text-[0.85rem]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="size-4 text-accent" aria-hidden="true" />
              Morgantown, West Virginia · UTC−5
            </span>
            <span className="flex items-center gap-4 text-fg-3">
              <span>
                ©{' '}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="link">
                  OpenStreetMap
                </a>{' '}
                contributors
              </span>
              <Ext href={MAP_LINK} className="font-medium text-fg-2 hover:text-fg">
                Larger map
              </Ext>
            </span>
          </figcaption>
        </figure>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-[0.82rem] text-fg-3 sm:px-8">
          <p>© 2026 {links.name}. Built with Next.js, set in Inter Tight.</p>
          <a href="#main" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
            Back to top <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
