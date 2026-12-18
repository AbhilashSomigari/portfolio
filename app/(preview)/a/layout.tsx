import type { ReactNode } from 'react'
import { JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import { PNav } from '@/designs/shared/PNav'
import { PreviewSwitcher } from '@/designs/shared/PreviewChrome'

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' })

export const metadata = { title: 'Preview A · Latent Space' }

export default function LatentLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`p-root look-a ${display.variable} ${mono.variable}`}>
      <PNav
        base="/a"
        brand={
          <span className="flex items-center gap-2.5 font-p-display text-sm font-medium text-p-text">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-p-accent font-p-mono text-[0.65rem] font-bold text-p-accent-ink">AS</span>
            <span className="sr-only sm:not-sr-only">Abhilash Somigari</span>
          </span>
        }
        barClassName="h-16"
        scrolledClassName="border-b border-p-line bg-p-bg/80 backdrop-blur-md"
        linkClassName="text-p-text-2 hover:text-p-text"
        activeClassName="bg-p-surface-2 text-p-text"
      />
      <main id="main">{children}</main>
      <PreviewSwitcher current="a" />
    </div>
  )
}
