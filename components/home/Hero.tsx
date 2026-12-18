import { contacts, person, stats } from '@/lib/portfolio'
import { ContactIcon, Evidence } from '@/components/ui/Evidence'
import { StreamText } from '@/components/visuals/StreamText'
import { CountUp } from '@/components/visuals/CountUp'
import { HeroConsole } from '@/components/visuals/HeroConsole'
import { cn } from '@/lib/site'

export function Hero() {
  const [first, ...rest] = person.name.split(' ')
  const last = rest.pop()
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
          {first} {rest.join(' ')} <br />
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

          <div className="min-w-0 lg:col-span-5 lg:pl-4">
            <HeroConsole />
          </div>
        </div>

        <h2 id="stats-title" className="sr-only">
          By the numbers
        </h2>
        <ul
          aria-labelledby="stats-title"
          className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-3 lg:grid-cols-6"
        >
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
