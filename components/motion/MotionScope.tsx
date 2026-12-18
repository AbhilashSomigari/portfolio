'use client'

import type { ReactNode } from 'react'
import { LazyMotion, MotionConfig } from 'motion/react'

// The animation features download on first use, so pages without an
// animated component never load them (the home page ships no Motion code).
const loadFeatures = () => import('./features').then((mod) => mod.default)

/** Wrap an animated component: `m.*` only (strict), and transforms turned
 *  off under prefers-reduced-motion. */
export function MotionScope({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
