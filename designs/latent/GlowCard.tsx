'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/site'

/** A card whose border and surface light up near the cursor. */
export function GlowCard({ className, children, hue = 'var(--p-accent)' }: { className?: string; children: ReactNode; hue?: string }) {
  return (
    <div
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty('--gx', `${event.clientX - rect.left}px`)
        event.currentTarget.style.setProperty('--gy', `${event.clientY - rect.top}px`)
      }}
      style={{ ['--glow' as string]: hue }}
      className={cn(
        'group/glow relative overflow-hidden rounded-p-lg border border-p-line bg-p-surface',
        'before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100',
        'before:bg-[radial-gradient(420px_circle_at_var(--gx,50%)_var(--gy,50%),color-mix(in_srgb,var(--glow)_10%,transparent),transparent_60%)]',
        className,
      )}
    >
      {children}
    </div>
  )
}
