import type { Metadata } from 'next'
import Link from 'next/link'
import { Inter_Tight } from 'next/font/google'
import { ArrowRight } from 'lucide-react'
import { DIRECTIONS } from '@/designs/shared/data'

const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' })

export const metadata: Metadata = { title: 'Redesign previews' }

const DETAILS: Record<(typeof DIRECTIONS)[number]['key'], { fonts: string; swatches: string[]; signature: string; diagram: string }> = {
  a: {
    fonts: 'Space Grotesk · JetBrains Mono',
    swatches: ['#07080a', '#14171b', '#eef0f2', '#c6f432', '#6cc7f0', '#ff9168'],
    signature: 'A 3D embedding field: one point cluster per main project. Hover bends it, hovering a cluster names the project, and clicking opens its case study.',
    diagram: 'Architecture as a node graph with data flowing along the edges.',
  },
  b: {
    fonts: 'IBM Plex Sans · IBM Plex Mono',
    swatches: ['#0d0e10', '#1a1d21', '#e8e6df', '#ffb224', '#3dd68c', '#ff6b6b'],
    signature: 'A terminal replays a Rootline investigation (alert, evidence, root cause, approval, eval gate) while a trace waterfall grows beneath it.',
    diagram: 'Architecture as a trace: one span per stage.',
  },
  c: {
    fonts: 'Bricolage Grotesque · Geist Mono',
    swatches: ['#f7f7f5', '#ffffff', '#0e1116', '#1f4fff', '#9a5b00', '#0b0d12'],
    signature: 'Fast When Certain, simulated: a LiDAR fan reveals the walls, particles spread as confidence drops, and speed follows the real controller formula.',
    diagram: 'Architecture as a signal-flow schematic. Light, with a dark mode toggle.',
  },
  d: {
    fonts: 'Inter Tight · Geist Mono',
    swatches: ['#fafafa', '#ffffff', '#0a0a0b', '#4f4fcf', '#15803d', '#0a0a0a'],
    signature: 'The headline streams in token by token, then a bento grid where every main project has a live miniature: agent graph, graders, the car, the forecast.',
    diagram: 'Architecture as stacked stage cards. Light, with a dark mode toggle.',
  },
}

export default function PreviewIndex() {
  return (
    <div className={`p-root look-d ${sans.variable}`} data-mode="light">
      <main className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="font-p-mono text-xs text-p-text-3">Redesign · 4 directions</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-p-text sm:text-5xl">Pick the one that feels like you.</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-p-text-2">
          Same content and the same structure in each; only the type, colour and motion change. Each has a home page and full case
          studies (start with Rootline). Use the bar at the bottom of any preview to flip between them. The live site is unchanged.
        </p>
        <ol className="mt-12 grid gap-4 md:grid-cols-2">
          {DIRECTIONS.map((direction) => {
            const detail = DETAILS[direction.key]
            return (
              <li key={direction.key} className="flex flex-col rounded-p-lg border border-p-line bg-p-surface p-6">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-2xl font-semibold tracking-[-0.03em] text-p-text">
                    <span className="text-p-text-3">{direction.key.toUpperCase()} · </span>
                    {direction.name}
                  </h2>
                </div>
                <p className="mt-1 font-p-mono text-[0.7rem] text-p-text-3">{detail.fonts}</p>
                <ul className="mt-4 flex gap-1.5" aria-label="Palette">
                  {detail.swatches.map((colour) => (
                    <li key={colour} className="size-7 rounded-md border border-black/10" style={{ background: colour }} title={colour} />
                  ))}
                </ul>
                <p className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-p-text-2">{detail.signature}</p>
                <p className="mt-2 text-sm text-p-text-3">{detail.diagram}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <a
                    href={`/${direction.key}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-p-accent px-4 py-2 text-sm font-medium text-p-accent-ink"
                  >
                    Open home <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                  <a
                    href={`/${direction.key}/work/rootline`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-p-line px-4 py-2 text-sm font-medium text-p-text hover:border-p-line-strong"
                  >
                    Rootline case study
                  </a>
                </div>
              </li>
            )
          })}
        </ol>
        <p className="mt-10 text-sm text-p-text-3">
          Current site for comparison: <Link href="/" className="text-p-accent underline underline-offset-4">/</Link>
        </p>
      </main>
    </div>
  )
}
