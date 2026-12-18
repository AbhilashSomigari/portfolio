import Image from 'next/image'
import { profile } from '@/content/profile'
import { focusAreas } from '@/content/focusAreas'
import { links } from '@/content/links'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-14 md:py-20">
      <Container>
        <SectionHeading id="about-title" index="02" eyebrow="About" title="Machine learning, held to a software-engineering bar" />
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-3">
            <Image
              src="/profile.jpg"
              alt={`Portrait of ${links.name}`}
              width={180}
              height={180}
              className="size-24 rounded-2xl border border-border object-cover grayscale-[15%] sm:size-28"
            />
            <dl className="mt-6 space-y-3 text-sm">
              <div>
                <dt className="eyebrow">Education</dt>
                <dd className="mt-1 text-text-secondary">{profile.education}</dd>
              </div>
              <div>
                <dt className="eyebrow">Based in</dt>
                <dd className="mt-1 text-text-secondary">{profile.location}</dd>
              </div>
              <div>
                <dt className="eyebrow">Status</dt>
                <dd className="mt-1 flex items-center gap-2 text-text-secondary">
                  <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {profile.availability}
                </dd>
              </div>
            </dl>
          </div>
          <div className="md:col-span-9">
            <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-text-secondary">
              {profile.about.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
              {focusAreas.map((area, index) => (
                <Reveal as="li" key={area.title} delay={index * 0.05} className="bg-bg-card p-6">
                  <p className="font-mono text-[0.7rem] text-accent">{String(index + 1).padStart(2, '0')}</p>
                  <h3 className="mt-3 text-base font-medium text-text">{area.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{area.summary}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}
