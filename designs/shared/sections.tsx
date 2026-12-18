import type { ReactNode } from 'react'
import { ArrowRight, BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/site'
import {
  certifications,
  codingProfiles,
  education,
  email,
  moreProjects,
  otherRepos,
  person,
  research,
  researchNote,
  roles,
  skills,
} from './data'
import { ContactLinks, Evidence, Ext } from './ui'

export type HeadingVariant = 'latent' | 'console' | 'schematic' | 'bento'

/** Section heading in each direction's voice. */
export function SectionHeading({
  id,
  index,
  title,
  lead,
  variant,
}: {
  id: string
  index: number
  title: string
  lead?: string
  variant: HeadingVariant
}) {
  const n = String(index).padStart(2, '0')
  return (
    <div className="mb-10 md:mb-14">
      {variant === 'latent' ? (
        <p className="font-p-mono text-xs text-p-text-3">
          <span className="text-p-accent">{n}</span> / {title.toLowerCase()}
        </p>
      ) : variant === 'console' ? (
        <p className="font-p-mono text-xs text-p-text-3">
          <span className="text-p-accent">$</span> cat {id}.md
        </p>
      ) : variant === 'schematic' ? (
        <p className="flex items-center gap-3 font-p-mono text-[0.7rem] uppercase tracking-[0.18em] text-p-text-3">
          <span className="text-p-accent">§{index}</span>
          <span className="h-px flex-1 bg-p-line-strong" aria-hidden="true" />
        </p>
      ) : (
        <p className="inline-flex rounded-full border border-p-line bg-p-surface px-3 py-1 font-p-mono text-[0.7rem] text-p-text-2">
          {title}
        </p>
      )}
      <h2
        id={`${id}-title`}
        className={cn(
          'mt-4 font-p-display text-p-text text-balance',
          variant === 'console' ? 'text-3xl font-semibold tracking-tight sm:text-4xl' : '',
          variant === 'latent' ? 'text-4xl font-medium tracking-[-0.03em] sm:text-5xl' : '',
          variant === 'schematic' ? 'text-4xl font-semibold tracking-[-0.025em] sm:text-[3.25rem] sm:leading-[1.02]' : '',
          variant === 'bento' ? 'text-4xl font-semibold tracking-[-0.035em] sm:text-5xl' : '',
        )}
      >
        {title}
      </h2>
      {lead ? <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-p-text-2 text-pretty">{lead}</p> : null}
    </div>
  )
}

export function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('scroll-mt-24 py-16 md:py-24', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">{children}</div>
    </section>
  )
}

/** Experience: one row per role, a single line of impact, more on demand. */
export function ExperienceList({ base, variant }: { base: string; variant: HeadingVariant }) {
  return (
    <ol className="border-t border-p-line">
      {roles.map((role) => (
        <li key={role.role + role.organization} className="grid gap-x-8 gap-y-2 border-b border-p-line py-7 md:grid-cols-[13rem_1fr]">
          <div className="font-p-mono text-xs leading-6 text-p-text-3">
            <p className={variant === 'console' ? 'text-p-accent' : 'text-p-text-2'}>{role.period}</p>
            <p>{role.location}</p>
          </div>
          <div>
            <h3 className="font-p-display text-xl font-medium text-p-text">
              {role.role}
              <span className="text-p-text-3"> · {role.organization}</span>
            </h3>
            <p className="mt-2 max-w-3xl leading-relaxed text-p-text-2">{role.summary}</p>
            {role.detail.length > 0 ? (
              <details className="details-reset group mt-2">
                <summary className="inline-flex cursor-pointer list-none items-center gap-1 font-p-mono text-[0.72rem] text-p-text-3 hover:text-p-text">
                  <span className="transition-transform group-open:rotate-90" aria-hidden="true">
                    ›
                  </span>
                  {role.detail.length} more
                </summary>
                <ul className="mt-2 space-y-1.5 text-[0.95rem] leading-relaxed text-p-text-2">
                  {role.detail.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </details>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              <p className="font-p-mono text-[0.7rem] text-p-text-3">{role.tech.join(' · ')}</p>
              {role.caseStudy ? (
                <a href={`${base}/work/${role.caseStudy}`} className="inline-flex items-center gap-1 text-sm text-p-accent hover:underline">
                  Case study <ArrowRight className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function ResearchGrid({ base, cardClassName }: { base: string; cardClassName?: string }) {
  return (
    <>
      <ul className="grid gap-4 md:grid-cols-3">
        {research.map((item) => (
          <li key={item.title} className={cn('flex flex-col rounded-p-lg border border-p-line bg-p-surface p-6', cardClassName)}>
            <h3 className="font-p-display text-lg font-medium text-p-text">{item.title}</h3>
            <p className="mt-2 flex-1 text-[0.93rem] leading-relaxed text-p-text-2">{item.description}</p>
            {item.metric ? (
              <div className="mt-4 border-t border-p-line pt-4">
                <p className="font-p-display text-3xl font-medium text-p-text">{item.metric.value}</p>
                <p className="mt-1 text-xs text-p-text-3">{item.metric.label}</p>
                <Evidence metric={item.metric} className="mt-2" />
              </div>
            ) : null}
            <p className="mt-4 font-p-mono text-[0.68rem] text-p-text-3">{item.tags.join(' · ')}</p>
            {item.href ? (
              <a href={`${base}${item.href}`} className="mt-3 inline-flex items-center gap-1 text-sm text-p-accent hover:underline">
                {item.linkLabel} <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-p-text-3">{researchNote}</p>
    </>
  )
}

export function MoreProjectsList() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <ul className="divide-y divide-p-line border-y border-p-line">
        {moreProjects.map((project) => (
          <li key={project.name} className="py-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Ext href={project.href} className="font-p-display text-lg font-medium text-p-text hover:text-p-accent">
                {project.name}
              </Ext>
              <span className="font-p-mono text-[0.68rem] text-p-text-3">{project.stack.join(' · ')}</span>
            </div>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed text-p-text-2">{project.oneLiner}</p>
            {project.demo ? (
              <Ext href={project.demo} className="mt-1.5 text-sm text-p-accent">
                Live demo
              </Ext>
            ) : null}
          </li>
        ))}
      </ul>
      <div>
        <p className="font-p-mono text-[0.7rem] uppercase tracking-wider text-p-text-3">Also on GitHub</p>
        <ul className="mt-3 space-y-1">
          {otherRepos.map((repo) => (
            <li key={repo.name}>
              <a
                href={repo.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-baseline justify-between gap-3 rounded-p px-2 py-1.5 -mx-2 text-sm hover:bg-p-surface"
              >
                <span className="truncate text-p-text">{repo.name}</span>
                <span className="shrink-0 font-p-mono text-[0.68rem] text-p-text-3">{repo.language ?? ''}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function SkillsGrid({ chipClassName }: { chipClassName?: string }) {
  return (
    <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {skills.map((group) => (
        <div key={group.category}>
          <dt className="font-p-mono text-[0.7rem] uppercase tracking-wider text-p-text-3">{group.category}</dt>
          <dd className="mt-3 flex flex-wrap gap-1.5">
            {group.skills.map((skill) => (
              <span key={skill} className={cn('rounded-p border border-p-line px-2.5 py-1 text-[0.82rem] text-p-text-2', chipClassName)}>
                {skill}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** About: who, education, certifications (verifiable), coding profiles. */
export function AboutBlock() {
  return (
    <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-4 text-[1.05rem] leading-relaxed text-p-text-2">
        {person.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="space-y-8">
        <div>
          <p className="font-p-mono text-[0.7rem] uppercase tracking-wider text-p-text-3">Education</p>
          <ul className="mt-3 space-y-4">
            {education.map((entry) => (
              <li key={entry.degree}>
                <p className="font-p-display text-lg font-medium text-p-text">{entry.degree}</p>
                <p className="text-sm text-p-text-2">
                  {entry.institution} · {entry.start} – {entry.end}
                  {entry.gpa ? ` · GPA ${entry.gpa}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-p-mono text-[0.7rem] uppercase tracking-wider text-p-text-3">Certifications</p>
          <ul className="mt-3 space-y-2.5">
            {certifications.map((cert) => (
              <li key={cert.name} className="flex items-start gap-2.5 text-sm">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-p-accent" aria-hidden="true" />
                <span>
                  <span className="text-p-text">{cert.name}</span>
                  <span className="text-p-text-3">
                    {' '}
                    · {cert.issuer}
                    {cert.date ? ` · ${cert.date}` : ''}
                  </span>
                  {cert.href ? (
                    <>
                      {' '}
                      <Ext href={cert.href} className="text-p-accent">
                        Verify
                      </Ext>
                    </>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-p-mono text-[0.7rem] uppercase tracking-wider text-p-text-3">Problem solving</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {codingProfiles.map((profile) => (
              <li key={profile.label}>
                <Ext href={profile.href} className="text-p-text hover:text-p-accent">
                  {profile.label}
                </Ext>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export function ContactBlock({ variant }: { variant: HeadingVariant }) {
  return (
    <div className="grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <p className="font-p-mono text-xs text-p-text-3">{person.availability}</p>
        <a
          href={`mailto:${email}`}
          className={cn(
            'mt-4 block font-p-display text-p-text decoration-p-accent underline-offset-8 hover:underline',
            variant === 'console' ? 'text-[clamp(1.25rem,3vw,2.25rem)] font-medium' : 'text-[clamp(1.3rem,3.4vw,2.75rem)] font-medium tracking-[-0.02em]',
          )}
        >
          {email.split('@')[0]}
          <wbr />@{email.split('@')[1]}
        </a>
      </div>
      <ContactLinks
        className="flex flex-wrap gap-2 lg:justify-end"
        itemClassName="inline-flex items-center gap-2 rounded-p border border-p-line-strong px-4 py-2.5 text-sm text-p-text transition-colors hover:border-p-accent hover:text-p-accent"
      />
    </div>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-p-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 pb-24 font-p-mono text-[0.7rem] text-p-text-3 sm:flex-row sm:justify-between sm:px-8">
        <p>
          © {person.name} · {person.location}
        </p>
        <p>Every number links to the file it came from.</p>
      </div>
    </footer>
  )
}
