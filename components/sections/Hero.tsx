import Link from 'next/link'
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react'
import { links } from '@/content/links'
import { profile } from '@/content/profile'
import { caseStudies } from '@/content/case-studies'
import { Container } from '@/components/ui/Container'
import { ButtonLink } from '@/components/ui/Button'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/BrandIcons'
import { SystemTrace } from '@/components/instruments/SystemTrace'

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pb-16 pt-32 sm:pt-36 md:pb-24 md:pt-44">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      <Container className="grid items-end gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{profile.role}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.location}</span>
          </p>
          <h1
            id="hero-title"
            className="font-display mt-5 text-[clamp(2.9rem,8.4vw,5.6rem)] leading-[0.95] tracking-[-0.03em] text-text"
          >
            <span className="sm:whitespace-nowrap">Abhilash Reddy</span> <em className="block italic text-text-secondary">Somigari</em>
          </h1>
          <p className="mt-7 max-w-xl text-xl leading-snug text-text text-balance sm:text-2xl">{profile.headline}</p>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-text-secondary">{profile.intro}</p>

          <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.72rem] text-text-tertiary" aria-label="Focus">
            {profile.disciplines.map((discipline) => (
              <li key={discipline} className="flex items-center gap-2">
                <span className="size-1 rounded-full bg-accent" aria-hidden="true" />
                {discipline}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href="#work">
              View case studies <ArrowDown className="size-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href={links.resume} variant="secondary" external>
              <FileText className="size-4" aria-hidden="true" /> Résumé
            </ButtonLink>
            <div className="flex items-center gap-1 pl-1">
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-10 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text"
                aria-label="GitHub profile (opens in a new tab)"
              >
                <GitHubIcon className="size-[18px]" />
              </a>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-10 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text"
                aria-label="LinkedIn profile (opens in a new tab)"
              >
                <LinkedInIcon className="size-[18px]" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <SystemTrace />
        </div>
      </Container>

      {/* Proof strip: the lead number from each case study, linked to it. */}
      <Container className="mt-16 md:mt-20">
        <ul
          className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-5"
          aria-label="Headline results"
        >
          {caseStudies.map((study, index) => {
            const metric = study.metrics[0]
            return (
              <li key={study.slug} className={`bg-bg ${index === 0 ? 'col-span-2 md:col-span-1' : ''}`}>
                <Link href={`/work/${study.slug}`} className="group block h-full px-4 py-5 transition-colors hover:bg-bg-card">
                  <span className="font-display block text-3xl text-text">{metric.value}</span>
                  <span className="mt-1.5 line-clamp-2 block text-xs leading-snug text-text-secondary">{metric.label}</span>
                  <span className="mt-3 flex items-center gap-1 font-mono text-[0.68rem] text-text-tertiary transition-colors group-hover:text-accent">
                    {study.title}
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
