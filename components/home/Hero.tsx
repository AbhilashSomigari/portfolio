import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { contacts, education, mainProjects, person, stats } from '@/lib/portfolio'
import { ContactIcon, Evidence } from '@/components/ui/Evidence'
import { StreamText } from '@/components/visuals/StreamText'
import { CountUp } from '@/components/visuals/CountUp'
import { cn } from '@/lib/site'

export function Hero() {
  const [first, ...rest] = person.name.split(' ')
  const last = rest.pop()
  const degree = education[0]
  const latest = mainProjects[0]
  return (
    <section aria-labelledby="hero-title" className="relative pt-32 sm:pt-40">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[0.8rem] font-medium text-fg-2">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-good opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-good" />
          </span>
          {person.availability}
        </p>

        <h1 id="hero-title" className="mt-7 text-[clamp(2.9rem,9vw,7rem)] font-semibold leading-[0.92] tracking-[-0.05em]">
          {first} {rest.join(' ')}{' '}
          <br />
          <span className="text-fg-3">{last}</span>
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[0.95rem] font-medium text-accent">{person.role} · Agentic systems · LLM evaluation</p>
            <p className="mt-3 text-balance text-[clamp(1.45rem,2.8vw,2.1rem)] font-medium leading-[1.2] tracking-[-0.025em]">
              <StreamText text={person.headline} />
            </p>
            <p className="mt-5 max-w-2xl text-pretty text-[1.05rem] leading-relaxed text-fg-2">{person.intro}</p>
            <ul className="mt-7 flex flex-wrap gap-2">
              {contacts.map((contact, i) => (
                <li key={contact.kind}>
                  <a
                    href={contact.href}
                    {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={cn(
                      'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors',
                      i === 0
                        ? 'bg-fg text-bg hover:opacity-85'
                        : 'border border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-2',
                    )}
                  >
                    <ContactIcon kind={contact.kind} />
                    {contact.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <aside aria-label="Profile summary" className="lg:col-span-5 lg:pl-6">
            <dl className="panel divide-y divide-line overflow-hidden">
              <div className="p-5">
                <dt className="label">Education</dt>
                <dd className="mt-1.5 font-semibold leading-snug">{degree.degree}</dd>
                <dd className="mt-0.5 text-[0.9rem] text-fg-2">
                  {degree.institution} · completed {degree.end}
                </dd>
              </div>
              <div className="p-5">
                <dt className="label">Focus</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {person.disciplines.map((discipline) => (
                    <span key={discipline} className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.82rem] font-medium text-accent">
                      {discipline}
                    </span>
                  ))}
                </dd>
              </div>
              <div className="p-5">
                <dt className="label">Latest work</dt>
                <dd className="mt-1.5">
                  <Link href={`/work/${latest.slug}`} className="group flex items-start justify-between gap-4">
                    <span>
                      <span className="block font-semibold group-hover:text-accent">{latest.title}</span>
                      <span className="mt-0.5 block text-[0.9rem] leading-snug text-fg-2">
                        {latest.metric.value} {latest.metric.label}
                      </span>
                    </span>
                    <ArrowRight className="mt-1 size-4 shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                  </Link>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 p-5">
                <dt className="label">Based in</dt>
                <dd className="text-[0.9rem] font-medium">{person.location}</dd>
              </div>
            </dl>
          </aside>
        </div>

        <h2 id="stats-title" className="sr-only">
          By the numbers
        </h2>
        <ul aria-labelledby="stats-title" className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((stat) => (
            <li key={stat.label} className="flex flex-col bg-surface p-5">
              <CountUp value={stat.value} className="text-[2.4rem] font-semibold leading-none tracking-[-0.04em] tabular-nums" />
              <p className="mt-2 flex-1 text-[0.85rem] leading-snug text-fg-2">{stat.label}</p>
              <Evidence context={stat.context} sources={stat.sources} className="mt-3" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
