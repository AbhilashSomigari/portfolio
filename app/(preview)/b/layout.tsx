import type { ReactNode } from 'react'
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import { PNav } from '@/designs/shared/PNav'
import { PreviewSwitcher } from '@/designs/shared/PreviewChrome'

const sans = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex-sans', display: 'swap' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex-mono', display: 'swap' })

export const metadata = { title: 'Preview B · Agent Console' }

export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`p-root look-b ${sans.variable} ${mono.variable}`}>
      <PNav
        base="/b"
        brand={
          <span className="font-p-mono text-[0.8rem] text-p-text">
            <span className="text-p-accent">abhilash</span>
            <span className="text-p-text-3">@</span>somigari<span className="text-p-text-3">:~$</span>
          </span>
        }
        barClassName="h-14 border-b border-transparent"
        scrolledClassName="border-p-line bg-p-bg/90 backdrop-blur-md"
        linkClassName="font-p-mono text-[0.78rem] text-p-text-2 hover:text-p-text"
        activeClassName="text-p-accent"
      />
      <main id="main">{children}</main>
      <PreviewSwitcher current="b" />
    </div>
  )
}
