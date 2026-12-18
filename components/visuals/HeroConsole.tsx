'use client'

import Link from 'next/link'
import { ConsoleReplay } from './ConsoleReplay'
import { heroRuns } from '@/content/hero'

const TITLES: Record<string, string> = {
  rootline: 'Rootline',
  evalforge: 'EvalForge',
  'fast-when-certain': 'Fast When Certain',
  'goes-cloud-forecasting': 'GOES-16 forecasting',
}

/** The hero's console: one short run of each main system, in turn. */
export function HeroConsole() {
  return (
    <ConsoleReplay
      runs={heroRuns}
      label="Illustrative replays of four systems, one after another. Rootline: a checkout alert is traced through metrics, logs and traces to the payment service, a human approves the fix, and its benchmark is 93.3% top-1 accuracy against 30.0% for an alert-only baseline. EvalForge: a suite is run and graded, the CI gates pass and the merge is allowed; the package is on PyPI with 121 tests. Fast When Certain: a particle filter's scan fit sets a confidence that scales the car's speed; 10 of 10 laps without contact on the real car. GOES-16: a residual CNN forecasts the next satellite frame with 0.61 K test error against 0.95 K for persistence, beating it on all 129 test sequences."
      footer={(index) => {
        const run = heroRuns[index]
        return (
          <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span>Illustrative replay · from each project’s README</span>
            <Link href={`/work/${run.slug}`} className="link font-medium text-fg-2">
              {TITLES[run.slug]} case study
            </Link>
          </span>
        )
      }}
    />
  )
}
