import Link from 'next/link'
import { ConsoleReplay } from './ConsoleReplay'
import { heroTrace } from '@/content/profile'

/** The hero's console: one Rootline incident, from alert to approved fix. */
export function HeroConsole() {
  return (
    <ConsoleReplay
      title="rootline · incident run"
      script={heroTrace}
      doneLabel="resolved"
      label="Illustrative replay of a Rootline incident run: a checkout alert, evidence gathered from metrics, logs, traces and recent changes, root cause found in the payment service, a fix approved by a human and executed at most once, then the benchmark result of 93.3% top-1 accuracy against 30.0% for an alert-only baseline."
      footer={
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span>Illustrative replay · steps from the Rootline README</span>
          <Link href="/work/rootline" className="link font-medium text-fg-2">
            Rootline case study
          </Link>
        </span>
      }
    />
  )
}
