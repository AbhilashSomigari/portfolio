import type { ReactNode } from 'react'

/** Numbered case-study section; `id` is used by the table of contents. */
export function CaseSection({
  id,
  index,
  title,
  children,
}: {
  id: string
  index: number
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t hairline pt-8">
      <p className="font-mono text-[0.7rem] text-accent">{String(index).padStart(2, '0')}</p>
      <h2 id={`${id}-title`} className="font-display mt-2 text-3xl text-text sm:text-[2.1rem]">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="prose-case max-w-[68ch] text-[1.05rem] leading-[1.75] text-text-secondary">
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
    </div>
  )
}
