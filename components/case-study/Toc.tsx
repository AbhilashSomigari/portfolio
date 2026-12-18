'use client'

import { useMemo } from 'react'
import { useActiveSection } from '@/lib/hooks/useActiveSection'
import { cn } from '@/lib/site'

/** Sticky table of contents with scroll-spy. `items` must be module-stable. */
export function Toc({ items }: { items: readonly { id: string; label: string }[] }) {
  // Keyed on the joined ids so the observer isn't rebuilt on every render.
  const key = items.map((item) => item.id).join('|')
  const ids = useMemo(() => key.split('|'), [key])
  const active = useActiveSection(ids, '-15% 0px -75% 0px')
  return (
    <nav aria-label="On this page" className="sticky top-28">
      <p className="eyebrow mb-4">On this page</p>
      <ol className="space-y-0.5 border-l hairline">
        {items.map((item, index) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
              className={cn(
                '-ml-px flex items-baseline gap-2.5 border-l py-1.5 pl-4 text-sm transition-colors',
                active === item.id
                  ? 'border-accent text-text'
                  : 'border-transparent text-text-tertiary hover:text-text-secondary',
              )}
            >
              <span className="font-mono text-[0.65rem]">{String(index + 1).padStart(2, '0')}</span>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
