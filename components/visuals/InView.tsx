'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Plays a figure's entrance once, when it scrolls into view.
 * Server HTML is the finished state. Only an element that starts below the
 * fold is "armed" (reset to its start state), so nothing visible at first
 * paint ever disappears, and reduced motion never arms.
 * CSS hooks: [data-fig='armed'] = start state, [data-fig='run'] = play.
 */
export function InView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (element.getBoundingClientRect().top < window.innerHeight) return
    element.dataset.fig = 'armed'
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        // Next frame, so the armed state is painted before the transition starts.
        requestAnimationFrame(() => requestAnimationFrame(() => (element.dataset.fig = 'run')))
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
