import type { ReactNode } from 'react'
import { cn } from '@/lib/site'

export function Tag({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[0.7rem] leading-5',
        accent ? 'border-accent-line bg-accent-soft text-accent' : 'border-border text-text-secondary',
      )}
    >
      {children}
    </span>
  )
}

export function TagList({ items, label }: { items: readonly string[]; label?: string }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={label}>
      {items.map((item) => (
        <li key={item}>
          <Tag>{item}</Tag>
        </li>
      ))}
    </ul>
  )
}
