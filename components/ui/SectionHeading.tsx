import type { ReactNode } from 'react'

/** Numbered, report-style section heading: "02 / About" over a serif title. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  id,
}: {
  index: string
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  id?: string
}) {
  return (
    <header className="mb-10 grid gap-4 border-t hairline pt-6 md:mb-14 md:grid-cols-12 md:gap-8">
      <p className="eyebrow md:col-span-3">
        <span className="text-accent">{index}</span> / {eyebrow}
      </p>
      <div className="md:col-span-9">
        <h2 id={id} className="font-display text-3xl leading-[1.1] text-text text-balance sm:text-4xl md:text-[2.75rem]">
          {title}
        </h2>
        {description ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary">{description}</p>
        ) : null}
      </div>
    </header>
  )
}
