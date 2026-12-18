import type { ReactNode } from 'react'
import { Inter_Tight } from 'next/font/google'
import { PNav } from '@/designs/shared/PNav'
import { ModeToggle, PreviewSwitcher } from '@/designs/shared/PreviewChrome'

const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' })

export const metadata = { title: 'Preview D · Bento Studio' }

// Geist Mono comes from the root layout.
export default function BentoLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`p-root look-d ${sans.variable}`} data-mode="light">
      <PNav
        base="/d"
        brand={
          <span className="flex items-center gap-2 text-[0.95rem] font-semibold tracking-[-0.02em] text-p-text">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-[9px] bg-p-text text-[0.62rem] font-semibold text-p-bg">AS</span>
            Abhilash Somigari
          </span>
        }
        barClassName="top-3 mx-auto h-14 max-w-6xl rounded-full border border-transparent sm:px-2 [&]:inset-x-3 sm:[&]:inset-x-6"
        scrolledClassName="border-p-line bg-p-surface/85 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.15)] backdrop-blur-md"
        linkClassName="rounded-full text-p-text-2 hover:text-p-text"
        activeClassName="bg-p-surface-2 text-p-text"
        actions={<ModeToggle className="grid size-9 place-items-center rounded-full text-p-text-2 hover:bg-p-surface-2 hover:text-p-text" />}
      />
      <main id="main">{children}</main>
      <PreviewSwitcher current="d" />
    </div>
  )
}
