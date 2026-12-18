'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'
import { Menu, X } from 'lucide-react'
import { useActiveSection } from '@/lib/hooks/useActiveSection'
import { cn } from '@/lib/site'
import { NAV } from './data'
import { links } from '@/content/links'

const IDS = NAV.map((item) => item.id)

interface Props {
  /** Route prefix, e.g. "/a". Links point at `${base}/#section`. */
  base: string
  brand: ReactNode
  /** Classes for the bar: each direction styles its own. */
  barClassName?: string
  /** Classes when the page has scrolled (condensed state). */
  scrolledClassName?: string
  linkClassName?: string
  activeClassName?: string
  /** Extra controls on the right (theme toggle, status). */
  actions?: ReactNode
}

export function PNav({ base, brand, barClassName, scrolledClassName, linkClassName, activeClassName, actions }: Props) {
  const active = useActiveSection(IDS)
  const [scrolled, setScrolled] = useState(false)
  const dialogId = useId()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const dialog = () => document.getElementById(dialogId) as HTMLDialogElement | null

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-300', barClassName, scrolled && scrolledClassName)}>
      <nav aria-label="Primary" className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href={`${base}/`} className="shrink-0">
          {brand}
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <li key={item.id}>
              <a
                href={`${base}/#${item.id}`}
                aria-current={active === item.id ? 'location' : undefined}
                className={cn('rounded-p px-3 py-1.5 text-sm transition-colors', linkClassName, active === item.id && activeClassName)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={() => dialog()?.showModal()}
            className="grid size-9 place-items-center rounded-p text-p-text-2 hover:text-p-text md:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </nav>

      <dialog
        id={dialogId}
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog()?.close()
        }}
        className="m-0 ml-auto h-dvh max-h-none w-[min(20rem,85vw)] border-l border-p-line bg-p-surface p-0 text-p-text backdrop:bg-black/50"
      >
        <div className="flex items-center justify-between px-5 py-4">
          <span className="font-p-mono text-xs text-p-text-3">Menu</span>
          <button
            type="button"
            autoFocus
            onClick={() => dialog()?.close()}
            className="grid size-9 place-items-center rounded-p text-p-text-2 hover:text-p-text"
            aria-label="Close menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <ul className="px-3">
          {NAV.map((item) => (
            <li key={item.id}>
              <a
                href={`${base}/#${item.id}`}
                onClick={() => dialog()?.close()}
                className="block rounded-p px-3 py-3 font-p-display text-2xl text-p-text hover:bg-p-surface-2"
              >
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <a href={links.resume} className="block rounded-p px-3 py-3 font-p-display text-2xl text-p-accent hover:bg-p-surface-2">
              Résumé
            </a>
          </li>
        </ul>
      </dialog>
    </header>
  )
}
