import Link from 'next/link'
import { ArrowRight, BadgeCheck, Cloud, Code2, Cpu, GraduationCap, Phone, Server, Sparkles, type LucideIcon } from 'lucide-react'
import {
  certifications,
  codingProfiles,
  contacts,
  education,
  email,
  phone,
  moreProjects,
  person,
  research,
  researchNote,
  sectionCopy,
  skills,
} from '@/lib/portfolio'
import { ContactIcon, Evidence, Ext, IconLink } from '@/components/ui/Evidence'
import { cn } from '@/lib/site'
import { Chip, Section } from './Section'

export function Research() {
  return (
    <Section id="research" index={3} eyebrow={sectionCopy.research.eyebrow} tagline={sectionCopy.research.tagline} lead={researchNote}>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {research.map((item) => (
          <li key={item.title} className="min-w-0">
            <article className="panel flex h-full flex-col p-6">
              <p className="flex flex-wrap items-center gap-2">
                <span className="label">{item.kind === 'publication' ? 'Publication · B.Tech project' : 'Research · case study'}</span>
                {item.manuscript ? <Chip tone="accent">Manuscript in preparation</Chip> : null}
              </p>
              <h3 className="mt-3 text-[1.25rem] font-semibold leading-snug tracking-[-0.02em]">{item.title}</h3>
              {item.venue ? <p className="mt-2 text-[0.82rem] leading-snug text-fg-3">{item.venue}</p> : null}
              <p className="mt-3 flex-1 text-pretty text-[0.95rem] leading-relaxed text-fg-2">{item.description}</p>
              <div className="mt-5 border-t border-line pt-4">
                <p className="flex items-baseline gap-2">
                  <span className="text-[1.9rem] font-semibold leading-none tracking-[-0.04em]">{item.metric.value}</span>
                  <span className="text-[0.85rem] text-fg-2">{item.metric.label}</span>
                </p>
                <Evidence context={item.metric.context} sources={[item.metric.source]} className="mt-2" />
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <Chip key={tag}>{tag}</Chip>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {item.kind === 'publication' ? (
                  <Ext href={item.href} className="text-[0.85rem] font-medium text-accent">
                    Read the paper
                  </Ext>
                ) : (
                  <Link href={item.href} className="group inline-flex items-center gap-1 text-[0.85rem] font-medium text-accent">
                    Read the case study
                    <span className="sr-only">: {item.title}</span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                )}
                {item.repoUrl ? (
                  <IconLink href={item.repoUrl} icon="github">
                    Code
                    <span className="sr-only"> for {item.title} on GitHub</span>
                  </IconLink>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function MoreProjects() {
  return (
    <Section
      id="projects"
      index={4}
      eyebrow={sectionCopy.projects.eyebrow}
      tagline={sectionCopy.projects.tagline}
      aside={
        <Link href="/work" className="group inline-flex items-center gap-1.5 text-sm font-medium text-fg-2 hover:text-fg">
          Everything on GitHub
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      }
    >
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {moreProjects.map((project) => (
          <li key={project.name} className="min-w-0">
            <article className="panel flex h-full flex-col p-6">
              <h3 className="text-[1.2rem] font-semibold tracking-[-0.02em]">{project.name}</h3>
              <p className="mt-2 flex-1 text-pretty text-[0.95rem] leading-relaxed text-fg-2">{project.oneLiner}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <Chip key={tech}>{tech}</Chip>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <IconLink href={project.href} icon="github">
                  Code
                  <span className="sr-only"> for {project.name} on GitHub</span>
                </IconLink>
                {project.demo ? (
                  <Ext href={project.demo} className="text-[0.85rem] font-medium text-accent">
                    Live demo<span className="sr-only"> of {project.name}</span>
                  </Ext>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}

const SKILL_ICONS: LucideIcon[] = [Sparkles, Cpu, Code2, Server, Cloud]

export function Skills() {
  return (
    <Section id="skills" index={5} eyebrow={sectionCopy.skills.eyebrow} tagline={sectionCopy.skills.tagline}>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {skills.map((group, i) => {
          const Icon = SKILL_ICONS[i] ?? Sparkles
          return (
            <li key={group.category} className={cn('min-w-0', i < 2 ? 'lg:col-span-3' : 'lg:col-span-2')}>
              <article className="panel h-full p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent" aria-hidden="true">
                    <Icon className="size-[18px]" />
                  </span>
                  <h3 className="text-[1.05rem] font-semibold tracking-[-0.01em]">{group.category}</h3>
                </div>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {group.skills.map((skill) => (
                    <li key={skill}>
                      <Chip>{skill}</Chip>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

export function About() {
  return (
    <Section id="about" index={6} eyebrow={sectionCopy.about.eyebrow} tagline={sectionCopy.about.tagline}>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="panel p-6 sm:p-8 lg:col-span-7">
          {person.about.map((paragraph, i) => (
            <p
              key={paragraph}
              className={cn(
                'max-w-[62ch] text-pretty leading-relaxed',
                i === 0 ? 'text-[1.15rem] text-fg' : 'mt-5 text-[1.02rem] text-fg-2',
              )}
            >
              {paragraph}
            </p>
          ))}
          <div className="mt-8 border-t border-line pt-6">
            <p className="label">Coding profiles</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {codingProfiles.map((profile) => (
                <li key={profile.label}>
                  <Ext
                    href={profile.href}
                    className="rounded-full border border-line px-3 py-1.5 text-[0.85rem] font-medium text-fg transition-colors hover:border-line-strong hover:bg-surface-2"
                  >
                    {profile.label}
                  </Ext>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-4 lg:col-span-5">
          <div className="panel p-6">
            <p className="label flex items-center gap-2">
              <GraduationCap className="size-4 text-accent" aria-hidden="true" />
              Education
            </p>
            <ul className="mt-4 space-y-5">
              {education.map((entry) => (
                <li key={entry.degree}>
                  <h3 className="text-[1.02rem] font-semibold leading-snug">{entry.degree}</h3>
                  <p className="mt-0.5 text-[0.9rem] text-fg-2">{entry.institution}</p>
                  <p className="mt-1 text-[0.8rem] text-fg-3">
                    {entry.start} – {entry.end}
                    {entry.gpa ? ` · GPA ${entry.gpa}` : ''}
                  </p>
                  {entry.coursework ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {entry.coursework.map((course) => (
                        <Chip key={course}>{course}</Chip>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
          <div className="panel p-6">
            <p className="label flex items-center gap-2">
              <BadgeCheck className="size-4 text-accent" aria-hidden="true" />
              Certifications
            </p>
            <ul className="mt-4 space-y-4">
              {certifications.map((cert) => (
                <li key={cert.name} className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-[0.95rem] font-semibold leading-snug">{cert.name}</h3>
                    <p className="mt-0.5 text-[0.8rem] text-fg-3">
                      {cert.issuer}
                      {cert.date ? ` · ${cert.date}` : ''}
                    </p>
                  </div>
                  {cert.href ? (
                    <Ext href={cert.href} className="shrink-0 text-[0.8rem] font-medium text-accent">
                      Verify<span className="sr-only"> {cert.name}</span>
                    </Ext>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  )
}

export function Contact() {
  const [user, domain] = email.split('@')
  return (
    <Section id="contact" index={7} eyebrow={sectionCopy.contact.eyebrow} tagline={sectionCopy.contact.tagline}>
      <div className="panel relative overflow-hidden p-6 sm:p-10">
        <p className="text-[0.95rem] text-fg-2">{person.availability}. The quickest ways to reach me:</p>
        <a
          href={`mailto:${email}`}
          className="mt-3 block text-[clamp(1.35rem,4.6vw,3rem)] font-semibold leading-tight tracking-[-0.035em] transition-colors hover:text-accent"
        >
          {user}
          <wbr />@{domain}
        </a>
        <a
          href={phone.href}
          className="mt-3 inline-flex items-center gap-2 text-[clamp(1.05rem,2.4vw,1.4rem)] font-medium tracking-[-0.015em] text-fg-2 transition-colors hover:text-accent"
        >
          <Phone className="size-[0.9em]" aria-hidden="true" />
          {phone.label}
        </a>
        <ul className="mt-8 flex flex-wrap gap-2">
          {contacts
            .filter((contact) => contact.kind !== 'email')
            .map((contact) => (
              <li key={contact.kind}>
                <a
                  href={contact.href}
                  {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-bg px-4 text-sm font-medium transition-colors hover:border-line-strong hover:bg-surface-2"
                >
                  <ContactIcon kind={contact.kind} />
                  {contact.label}
                </a>
              </li>
            ))}
        </ul>
        <p className="mt-6 text-[0.85rem] text-fg-3">Based in {person.location} (UTC−5).</p>
      </div>
    </Section>
  )
}
