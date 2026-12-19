'use client'

import { useEffect, useId, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Command, Menu, X } from 'lucide-react'
import { useActiveSection } from '@/lib/hooks/useActiveSection'
import { cn, SECTIONS } from '@/lib/site'
import { links } from '@/content/links'
import { ThemeToggle } from './ThemeToggle'
import { OPEN_PALETTE_EVENT } from './events'

const IDS = SECTIONS.map((item) => item.id)

/** Floating pill nav: scroll-spy on the home page, ⌘K, theme, mobile sheet. */
export function SiteNav() {
  const pathname = usePathname()
  const onHome = pathname === '/'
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
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`)

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:pt-4">
      <nav
        aria-label="Primary"
        className={cn(
          'mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full border px-2 pl-4 transition-all duration-300 sm:pl-5',
          scrolled
            ? 'border-line bg-surface/85 shadow-[var(--shadow-float)] backdrop-blur-xl'
            : 'border-transparent bg-transparent',
        )}
      >
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[0.95rem] font-semibold tracking-tight">
          {/* Decorative: the name beside it is the link's accessible text. */}
          <Image
            src="/profile.jpg"
            alt=""
            width={28}
            height={28}
            priority
            className="size-7 rounded-full object-cover ring-1 ring-line-strong"
          />
          <span className="hidden sm:inline">{links.name}</span>
          <span className="sm:hidden">Abhilash</span>
        </Link>

        <ul className="hidden items-center gap-0.5 md:flex">
          {SECTIONS.map((item) => {
            const current = onHome && active === item.id
            return (
              <li key={item.id}>
                <a
                  href={href(item.id)}
                  aria-current={current ? 'location' : undefined}
                  className={cn(
                    'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                    current ? 'bg-surface-2 text-fg' : 'text-fg-2 hover:text-fg',
                  )}
                >
                  {item.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
            className="hidden h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg sm:inline-flex"
            aria-keyshortcuts="Meta+K Control+K"
          >
            <Command className="size-3.5" aria-hidden="true" />
            <span>Search</span>
            <kbd className="font-sans text-fg-3">⌘K</kbd>
          </button>
          <ThemeToggle />
          <a
            href={links.resume}
            className="hidden h-9 items-center rounded-full bg-fg px-4 text-sm font-medium text-bg transition-opacity hover:opacity-85 md:inline-flex"
          >
            Résumé
          </a>
          <button
            type="button"
            onClick={() => dialog()?.showModal()}
            className="grid size-9 place-items-center rounded-full text-fg-2 hover:bg-surface-2 hover:text-fg md:hidden"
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
        className="m-0 ml-auto h-dvh max-h-none w-[min(20rem,85vw)] border-l border-line bg-surface p-0 text-fg"
      >
        <div className="flex items-center justify-between px-5 py-4">
          <span className="label">Menu</span>
          <button
            type="button"
            autoFocus
            onClick={() => dialog()?.close()}
            className="grid size-9 place-items-center rounded-full text-fg-2 hover:bg-surface-2 hover:text-fg"
            aria-label="Close menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <ul className="px-3">
          {SECTIONS.map((item) => (
            <li key={item.id}>
              <a
                href={href(item.id)}
                onClick={() => dialog()?.close()}
                className="block rounded-card px-3 py-3 text-2xl font-medium tracking-tight hover:bg-surface-2"
              >
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/work" onClick={() => dialog()?.close()} className="block rounded-card px-3 py-3 text-2xl font-medium tracking-tight hover:bg-surface-2">
              All projects
            </Link>
          </li>
          <li>
            <a href={links.resume} className="block rounded-card px-3 py-3 text-2xl font-medium tracking-tight text-accent hover:bg-surface-2">
              Résumé
            </a>
          </li>
        </ul>
      </dialog>
    </header>
  )
}
