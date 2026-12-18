import type { ReactNode } from 'react'
import { Bricolage_Grotesque } from 'next/font/google'
import { PNav } from '@/designs/shared/PNav'
import { ModeToggle, PreviewSwitcher } from '@/designs/shared/PreviewChrome'

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' })

export const metadata = { title: 'Preview C · Sensor / Signal' }

// Geist Mono comes from the root layout.
export default function SensorLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`p-root look-c ${display.variable}`} data-mode="light">
      <PNav
        base="/c"
        brand={
          <span className="flex items-center gap-2 font-p-display text-[0.95rem] font-bold tracking-[-0.02em] text-p-text">
            <span aria-hidden="true" className="grid size-6 place-items-center rounded-[3px] border-2 border-p-accent font-p-mono text-[0.55rem] text-p-accent">AS</span>
            Somigari
          </span>
        }
        barClassName="h-14 border-b border-transparent"
        scrolledClassName="border-p-line bg-p-bg/90 backdrop-blur-md"
        linkClassName="text-p-text-2 hover:text-p-text"
        activeClassName="text-p-accent"
        actions={<ModeToggle />}
      />
      <main id="main">{children}</main>
      <PreviewSwitcher current="c" />
    </div>
  )
}
