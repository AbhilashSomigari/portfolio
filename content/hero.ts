// The hero console's scripts. Kept apart from profile.ts because the console
// is a client component: importing this file must not pull every case study
// into the browser bundle.
import type { HeroRun } from './types.ts'

/**
 * The hero console replays one short run of each main system in turn. Every
 * line names something its README or results file describes, and the numbers
 * are the ones published there (or on the résumé, for EvalForge's tests).
 * Where a value wasn't measured (Fast When Certain's confidence on the final
 * car map), the line states the rule instead of a reading.
 */
export const heroRuns: HeroRun[] = [
  {
    slug: 'rootline',
    title: 'rootline · incident run',
    doneLabel: 'resolved',
    script: [
      { text: 'alert       checkout · 5xx errors rising', tone: 'warn' },
      { text: '→ gather    metrics · logs · traces · deploys', tone: 'mid' },
      { text: '→ logs      payment_processor_error', tone: 'mid' },
      { text: '→ traces    jaeger · checkout → payment', tone: 'mid' },
      { text: 'root cause  payment · availability', tone: 'accent', gap: true },
      { text: '✓ approved  by a human · runs at most once', tone: 'good' },
      { text: 'benchmark   93.3% top-1 vs 30.0% alert-only', tone: 'fg', gap: true },
    ],
  },
  {
    slug: 'evalforge',
    title: 'evalforge · CI gate',
    doneLabel: 'passed',
    script: [
      { text: 'suite       checkout-agent · 3 trials/task', tone: 'mid' },
      { text: '→ run       refund-order × 3 · concurrency 8', tone: 'mid' },
      { text: '→ agent     lookup_order → issue_refund', tone: 'mid' },
      { text: '→ grade     2 graders per trial · all ✓', tone: 'mid' },
      { text: 'gates       task_success ≥ 0.90 · drop ≤ 0.03', tone: 'accent', gap: true },
      { text: '✓ exit 0    merge allowed', tone: 'good' },
      { text: 'pypi        evalforge-agents · 121 tests', tone: 'fg', gap: true },
    ],
  },
  {
    slug: 'fast-when-certain',
    title: 'fast-when-certain · lap',
    doneLabel: '10/10 laps',
    script: [
      { text: 'scan        lidar → particle filter (2,000)', tone: 'mid' },
      { text: '→ fit       share of beams that match the map', tone: 'mid' },
      { text: '→ trust     confidence from fit: 0.35 → 0.55', tone: 'mid' },
      { text: '→ speed     slow when unsure, full when sure', tone: 'mid' },
      { text: '→ avoid     follow-the-gap around cones', tone: 'accent', gap: true },
      { text: '✓ real car  10/10 laps without contact', tone: 'good' },
      { text: 'simulation  2.04 m/s · passes with 0 contacts', tone: 'fg', gap: true },
    ],
  },
  {
    slug: 'goes-cloud-forecasting',
    title: 'goes-16 · next-frame forecast',
    doneLabel: 'beat baseline',
    script: [
      { text: 'input       6 past band-13 frames · 30 min', tone: 'mid' },
      { text: '→ model     residual CNN predicts the change', tone: 'mid' },
      { text: '→ forecast  last frame + change, 5 min ahead', tone: 'mid' },
      { text: '→ baseline  persistence: next = last frame', tone: 'mid' },
      { text: 'test MAE    0.61 K vs 0.95 K (−35.0%)', tone: 'accent', gap: true },
      { text: '✓ 129/129   test sequences beat persistence', tone: 'good' },
      { text: 'lesson      whole-frame models lost to it', tone: 'fg', gap: true },
    ],
  },
]
