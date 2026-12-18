'use client'

import { useRef } from 'react'
import { person } from '../shared/data'
import { ContactLinks } from '../shared/ui'
import { SensorField, type Readout } from './SensorField'

export function SensorHero({ base }: { base: string }) {
  const readout = useRef<Readout>({ r: null, c: null, v: null, bar: null })

  return (
    <section aria-labelledby="hero-title" className="border-b border-p-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-28 sm:px-8 lg:min-h-[100svh] lg:grid-cols-[1fr_1.08fr] lg:items-center lg:pt-24">
        <div>
          <p className="flex items-center gap-3 font-p-mono text-[0.7rem] uppercase tracking-[0.18em] text-p-text-3">
            <span className="text-p-accent">§0</span> {person.role}
          </p>
          <h1 id="hero-title" className="mt-6 font-p-display text-[clamp(2.9rem,6.6vw,5.2rem)] font-bold leading-[0.95] tracking-[-0.035em] text-p-text">
            {person.firstName} <span className="text-p-accent">{person.lastName}</span>
          </h1>
          <p className="mt-4 font-p-mono text-[0.78rem] text-p-text-2">{person.credential}</p>
          <p className="mt-8 max-w-xl font-p-display text-2xl font-medium leading-snug tracking-[-0.01em] text-p-text text-balance">{person.headline}</p>
          <p className="mt-4 max-w-lg leading-relaxed text-p-text-2">{person.intro}</p>
          <ContactLinks
            className="mt-8 flex flex-wrap gap-2"
            itemClassName="inline-flex items-center gap-2 rounded-p border border-p-line-strong bg-p-surface px-4 py-2.5 text-sm font-medium text-p-text transition-colors hover:border-p-accent hover:text-p-accent [li:first-child>&]:border-p-text [li:first-child>&]:bg-p-text [li:first-child>&]:text-p-bg [li:first-child>&]:hover:bg-p-accent [li:first-child>&]:hover:border-p-accent [li:first-child>&]:hover:text-p-accent-ink"
          />
        </div>

        <figure className="overflow-hidden rounded-p-lg border border-p-line-strong bg-p-surface">
          <div className="flex items-center justify-between gap-4 border-b border-p-line px-4 py-2.5 font-p-mono text-[0.68rem] text-p-text-3">
            <span>
              <span className="text-p-text">Fast When Certain</span>
              <span className="hidden sm:inline"> · lidar + particle filter</span>
            </span>
            <a href={`${base}/work/fast-when-certain`} className="text-p-accent hover:underline">
              case study →
            </a>
          </div>
          <div className="relative aspect-[16/10] bg-[linear-gradient(var(--p-line)_1px,transparent_1px),linear-gradient(90deg,var(--p-line)_1px,transparent_1px)] bg-[size:32px_32px] bg-center">
            <SensorField readout={readout} />
          </div>
          <div className="grid grid-cols-3 border-t border-p-line">
            {(
              [
                ['r', 'inlier ratio', ''],
                ['c', 'confidence', ''],
                ['v', 'speed', 'm/s'],
              ] as const
            ).map(([key, label, unit]) => (
              <div key={key} className="border-r border-p-line px-4 py-3 last:border-r-0">
                <p className="font-p-mono text-[0.62rem] uppercase tracking-wider text-p-text-3">
                  {key} · {label}
                </p>
                <p className="mt-1 font-p-mono text-xl tabular-nums text-p-text">
                  <span
                    ref={(el) => {
                      readout.current[key] = el
                    }}
                  >
                    {key === 'r' ? '0.68' : key === 'c' ? '1.00' : '2.04'}
                  </span>
                  {unit ? <span className="ml-1 text-xs text-p-text-3">{unit}</span> : null}
                </p>
              </div>
            ))}
          </div>
          <div className="border-t border-p-line px-4 py-3">
            <div className="flex justify-between font-p-mono text-[0.62rem] text-p-text-3">
              <span>0.80 m/s floor</span>
              <span>v = 0.8 + c · (2.04 − 0.8)</span>
              <span>2.04</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-p-surface-2">
              <div
                ref={(el) => {
                  readout.current.bar = el
                }}
                className="h-full origin-left rounded-full bg-p-accent transition-transform duration-150"
              />
            </div>
          </div>
          <figcaption className="border-t border-p-line px-4 py-2.5 text-[0.72rem] leading-relaxed text-p-text-3">
            Simulation. The controller formula and the car&apos;s thresholds (0.35 / 0.55) are the real ones; the inlier ratio is synthetic,
            dipping on two feature-poor straights.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
