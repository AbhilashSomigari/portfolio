import { skills } from '@/content/skills'
import { education, certifications } from '@/content/education'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

/** Skills (grouped, no proficiency bars) plus education and certifications. */
export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="py-14 md:py-20">
      <Container>
        <SectionHeading id="skills-title" index="05" eyebrow="Skills & education" title="Toolkit" />
        <dl className="grid gap-x-8 md:grid-cols-2">
          {skills.map((group) => (
            <div key={group.category} className="grid grid-cols-1 gap-2 border-t hairline py-5 sm:grid-cols-[11rem_1fr]">
              <dt className="eyebrow pt-0.5">{group.category}</dt>
              <dd className="text-[0.95rem] leading-relaxed text-text">{group.skills.join(', ')}</dd>
            </div>
          ))}
        </dl>

        <div id="education" className="mt-16 grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <h3 className="eyebrow mb-4">Education</h3>
            <ul className="space-y-6">
              {education.map((entry) => (
                <li key={entry.institution} className="border-t hairline pt-5">
                  <p className="font-mono text-xs text-text-tertiary">
                    {entry.start} – {entry.end}
                  </p>
                  <p className="font-display mt-1.5 text-2xl text-text">{entry.degree}</p>
                  <p className="mt-1 text-sm text-text-secondary">
                    {entry.institution} · {entry.location}
                    {entry.gpa ? ` · GPA ${entry.gpa}` : ''}
                  </p>
                  {entry.coursework ? (
                    <p className="mt-2 text-sm text-text-tertiary">Coursework: {entry.coursework.join(', ')}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-5">
            <h3 className="eyebrow mb-4">Certifications</h3>
            <ul className="space-y-4">
              {certifications.map((cert) => (
                <li key={cert.name} className="border-t hairline pt-5">
                  <p className="text-base text-text">{cert.name}</p>
                  <p className="mt-1 text-sm text-text-secondary">
                    {cert.issuer}
                    {cert.date ? ` · ${cert.date}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}
