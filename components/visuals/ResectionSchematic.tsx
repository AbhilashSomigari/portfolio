'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// The manuscript's worked example (one procedure), in pixels.
const P_REF = 943_175
const P_CUT = 233_912
const P_UNCUT = 157_795
const K = P_REF / (P_CUT + P_UNCUT)
const RATIO = (K * P_CUT) / P_REF
// Shown exactly as the manuscript's table prints them.
const K_PRINTED = '2.4078'
const RATIO_PRINTED = '59.72%'
// k is an area ratio, so the final frame is drawn at 1/√k of the reference size.
const FINAL_SCALE = 1 / Math.sqrt(K)

const fmt = (n: number) => n.toLocaleString('en-US')

// A stylised stomach (not traced from any patient image): the J-shaped organ,
// and the narrow sleeve along the lesser curvature that the operation keeps.
const STOMACH =
  'M72 12 C 80 30, 78 60, 100 88 C 118 108, 150 104, 182 94 L 188 110 C 160 138, 112 152, 78 142 C 40 130, 24 90, 34 52 C 40 30, 54 18, 72 12 Z'
const SLEEVE = 'M72 12 C 80 30, 78 60, 100 88 C 118 108, 150 104, 182 94 L 188 110 C 160 126, 122 130, 96 114 C 70 96, 62 62, 60 24 Z'

function Panel({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col rounded-card border border-line bg-bg p-4">
      <p className="text-[0.82rem] font-semibold">
        <span className="mr-2 tabular-nums text-fg-3">{step}</span>
        {title}
      </p>
      {children}
    </div>
  )
}

/**
 * How the cut ratio is measured, as a looping schematic: box-prompted
 * segmentation of the reference frame, the removed and remaining regions in a
 * final frame at a different zoom, then the scale correction and the ratio.
 * Plays only while on screen; with reduced motion it shows the finished figure.
 */
export function ResectionSchematic() {
  const root = useRef<HTMLElement>(null)
  const [play, setPlay] = useState(false)

  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setPlay(entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <figure ref={root} data-play={play} className="resection panel overflow-hidden">
      <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
        <Panel step={1} title="Reference frame">
          <svg viewBox="0 0 220 160" className="mx-auto mt-3 max-h-36 w-full sm:max-h-none" aria-hidden="true">
            <path d={STOMACH} fill="var(--accent)" fillOpacity={0.28} stroke="var(--accent)" strokeWidth={1.5} data-step="ref" />
            <rect
              x={24}
              y={6}
              width={172}
              height={150}
              rx={4}
              fill="none"
              stroke="var(--fg-3)"
              strokeWidth={1.2}
              pathLength={1}
              data-step="box"
            />
          </svg>
          <p className="mt-3 text-[0.82rem] leading-snug text-fg-2">
            Box prompt → SAM3 mask
            <span className="mt-1 block font-medium tabular-nums text-fg">P_ref = {fmt(P_REF)} px</span>
          </p>
        </Panel>

        <Panel step={2} title="Final frame, zoomed out">
          <svg viewBox="0 0 220 160" className="mx-auto mt-3 max-h-36 w-full sm:max-h-none" aria-hidden="true">
            <g transform={`translate(${110 - 110 * FINAL_SCALE} ${80 - 80 * FINAL_SCALE}) scale(${FINAL_SCALE})`}>
              <path d={STOMACH} fill="var(--warn)" fillOpacity={0.35} stroke="var(--warn)" strokeWidth={2} data-step="cut" />
              <path d={SLEEVE} fill="var(--good)" fillOpacity={0.45} stroke="var(--good)" strokeWidth={2} data-step="sleeve" />
            </g>
          </svg>
          <p className="mt-3 text-[0.82rem] leading-snug text-fg-2">
            <span className="block">
              <span className="mr-1.5 inline-block size-2 rounded-full bg-warn" aria-hidden="true" />
              Removed, P_cut = <span className="font-medium tabular-nums text-fg">{fmt(P_CUT)}</span>
            </span>
            <span className="mt-1 block">
              <span className="mr-1.5 inline-block size-2 rounded-full bg-good" aria-hidden="true" />
              Sleeve, P_uncut = <span className="font-medium tabular-nums text-fg">{fmt(P_UNCUT)}</span>
            </span>
          </p>
        </Panel>

        <Panel step={3} title="Correct the scale, measure">
          <dl className="mt-3 flex flex-1 flex-col justify-center gap-3 text-[0.82rem] leading-snug">
            <div>
              <dt className="text-fg-2">k = P_ref ÷ (P_cut + P_uncut)</dt>
              <dd className="mt-0.5 font-medium tabular-nums">= {K_PRINTED}</dd>
            </div>
            <div>
              <dt className="text-fg-2">R = k × P_cut ÷ P_ref</dt>
              <dd className="mt-0.5 text-[1.6rem] font-semibold tracking-[-0.02em] tabular-nums text-accent">
                {RATIO_PRINTED}
              </dd>
            </div>
          </dl>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div className="h-full" style={{ width: `${RATIO * 100}%` }}>
              <div className="size-full rounded-full bg-accent" data-step="bar" />
            </div>
          </div>
          <p className="mt-1.5 text-[0.75rem] text-fg-3">share of the stomach removed</p>
        </Panel>
      </div>
      <figcaption className="border-t border-line px-5 py-3 text-[0.82rem] leading-relaxed text-fg-3">
        Schematic, not patient imagery. The numbers are the manuscript’s worked example: the final frame shows the stomach smaller because
        the camera zoomed out, and k corrects for that before the removed share is measured.
      </figcaption>
    </figure>
  )
}
