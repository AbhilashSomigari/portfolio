'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useActiveSection } from '@/lib/hooks/useActiveSection'
import { cn } from '@/lib/site'

/** Sticky contents with scroll-spy and a reading-progress bar.
 *  `items` must be module-stable. */
export function Toc({ items, minutes }: { items: readonly { id: string; label: string }[]; minutes: number }) {
  // Keyed on the joined ids so the observer isn't rebuilt on every render.
  const key = items.map((item) => item.id).join('|')
  const ids = useMemo(() => key.split('|'), [key])
  const active = useActiveSection(ids, '-15% 0px -75% 0px')
  const bar = useRef<HTMLSpanElement>(null)

  // Progress through the article body, written straight to the bar's style
  // (no React state per scroll event).
  useEffect(() => {
    const first = document.getElementById(ids[0])
    const last = document.getElementById(ids[ids.length - 1])
    if (!first || !last) return
    let raf = 0
    const update = () => {
      raf = 0
      const start = first.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3
      const end = last.getBoundingClientRect().bottom + window.scrollY - window.innerHeight
      const p = Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start)))
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ids])

  return (
    <nav aria-label="On this page" className="sticky top-28">
      <div className="flex items-center justify-between">
        <p className="label">On this page</p>
        <p className="text-[0.75rem] text-fg-3">{minutes} min read</p>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        <span ref={bar} className="block h-full origin-left scale-x-0 rounded-full bg-accent" />
      </div>
      <ol className="mt-4 space-y-0.5">
        {items.map((item, index) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
              className={cn(
                'flex items-baseline gap-3 rounded-lg px-3 py-1.5 text-[0.9rem] transition-colors',
                active === item.id ? 'bg-surface-2 font-medium text-fg' : 'text-fg-2 hover:text-fg',
              )}
            >
              <span className={cn('text-[0.75rem] tabular-nums', active === item.id ? 'text-accent' : 'text-fg-3')}>
                {String(index + 1).padStart(2, '0')}
              </span>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
