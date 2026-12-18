'use client'

import { useEffect, useRef, useState } from 'react'

/** Splits "93.3%", "−35.0%", "10 / 10" into the first number and its surroundings. */
function parse(value: string) {
  const match = value.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/)
  if (!match) return null
  const [, before, number, after] = match
  return { before, target: Number(number), decimals: number.includes('.') ? number.split('.')[1].length : 0, after }
}

/** Scoreboard-style count-up the first time the number scrolls into view.
 *  Renders the final value on the server, so nothing is wrong without JS. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const parsed = parse(value)
  const [shown, setShown] = useState<number | null>(null)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || !parsed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Already on screen at load: leave it alone rather than flash from zero.
    if (element.getBoundingClientRect().top < window.innerHeight) return
    let raf = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / 900)
          const eased = 1 - (1 - p) ** 3
          setShown(p >= 1 ? null : parsed.target * eased)
          if (p < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.6 },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <span ref={ref} className={className}>
      {parsed && shown !== null ? `${parsed.before}${shown.toFixed(parsed.decimals)}${parsed.after}` : value}
    </span>
  )
}
