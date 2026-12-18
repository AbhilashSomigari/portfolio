import { ArrowUpRight, FileText, Mail } from 'lucide-react'
import { links } from '@/content/links'
import { profile } from '@/content/profile'
import { Container } from '@/components/ui/Container'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/BrandIcons'
import { CopyEmail } from './CopyEmail'

export function Contact() {
  const channels = [
    { label: 'GitHub', value: `@${links.githubHandle}`, href: links.github, icon: <GitHubIcon className="size-4" /> },
    { label: 'LinkedIn', value: links.linkedinHandle, href: links.linkedin, icon: <LinkedInIcon className="size-4" /> },
    { label: 'Résumé', value: 'PDF, one page', href: links.resume, icon: <FileText className="size-4" aria-hidden="true" /> },
  ]
  return (
    <section id="contact" aria-labelledby="contact-title" className="pb-8 pt-16 md:pt-24">
      <Container>
        <div className="card relative overflow-hidden rounded-3xl p-8 sm:p-12 md:p-16">
          <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0" />
          <div className="relative grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow">
                <span className="text-accent">06</span> / Contact
              </p>
              <h2 id="contact-title" className="font-display mt-5 text-4xl leading-[1.05] text-text text-balance sm:text-5xl md:text-6xl">
                Building something that has to <em className="italic text-text-secondary">actually work?</em>
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-text-secondary">
                {profile.availability}. The fastest way to reach me is email.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${links.email}`}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-text px-5 text-sm font-medium text-bg transition-colors hover:bg-accent"
                >
                  <Mail className="size-4" aria-hidden="true" />
                  {links.email}
                </a>
                <CopyEmail email={links.email} />
              </div>
            </div>
            <ul className="self-end lg:col-span-5">
              {channels.map((channel) => (
                <li key={channel.label} className="border-t hairline last:border-b">
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 py-4 text-sm"
                  >
                    <span className="text-text-secondary group-hover:text-accent">{channel.icon}</span>
                    <span className="w-20 text-text">{channel.label}</span>
                    <span className="flex-1 truncate font-mono text-xs text-text-tertiary">{channel.value}</span>
                    <ArrowUpRight
                      className="size-4 text-text-tertiary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}
