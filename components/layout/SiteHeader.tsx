'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Command, Menu, X } from 'lucide-react'
import { links } from '@/content/links'
import { SECTIONS, SECTION_IDS, cn } from '@/lib/site'
import { useActiveSection } from '@/lib/hooks/useActiveSection'
import { useScrollProgress } from '@/lib/hooks/useScrollProgress'
import { ThemeToggle } from './ThemeToggle'
import { openCommandPalette } from './events'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export function SiteHeader() {
  const pathname = usePathname()
  const onHome = pathname === '/'
  const active = useActiveSection(onHome ? SECTION_IDS : [])
  const [condensed, setCondensed] = useState(false)
  const progressRef = useScrollProgress<HTMLDivElement>()
  const menuRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const onScroll = () => setCondensed(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Sliding active-section indicator, measured from the active link.
  const listRef = useRef<HTMLUListElement>(null)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)
  const measure = useCallback(() => {
    const list = listRef.current
    const link = active ? list?.querySelector<HTMLElement>(`[data-section="${active}"]`) : null
    setIndicator(link ? { left: link.offsetLeft, width: link.offsetWidth } : null)
  }, [active])
  useIsoLayoutEffect(() => {
    measure()
  }, [measure])
  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const sectionHref = (id: string) => (onHome ? `#${id}` : `/#${id}`)
  const closeMenu = () => menuRef.current?.close()

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          'pointer-events-auto relative mx-auto flex max-w-5xl items-center justify-between gap-3 overflow-hidden rounded-full border pl-4 pr-2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          condensed || !onHome
            ? 'h-12 border-border bg-[var(--header-bg)] shadow-[var(--shadow-float)] backdrop-blur-xl'
            : 'h-14 border-transparent bg-transparent',
        )}
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-full text-sm font-medium text-text"
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-full border border-border-strong font-display text-[0.8rem] italic text-text transition-colors group-hover:border-accent group-hover:text-accent"
          >
            {links.initials}
          </span>
          {/* Visible from sm up; still the link's name for screen readers below that. */}
          <span className="sr-only sm:not-sr-only">{links.shortName}</span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul ref={listRef} className="relative flex items-center gap-0.5">
            {indicator ? (
              <li
                aria-hidden="true"
                className="absolute inset-y-1 -z-0 rounded-full bg-bg-elevated transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ left: indicator.left, width: indicator.width }}
              />
            ) : null}
            {SECTIONS.map((section) => (
              <li key={section.id} className="relative">
                <a
                  href={sectionHref(section.id)}
                  data-section={section.id}
                  aria-current={active === section.id ? 'location' : undefined}
                  className={cn(
                    'block rounded-full px-3.5 py-1.5 text-[0.82rem] transition-colors',
                    active === section.id ? 'text-text' : 'text-text-secondary hover:text-text',
                  )}
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={openCommandPalette}
            className="hidden h-8 items-center gap-1.5 rounded-full border border-border px-3 font-mono text-[0.7rem] text-text-secondary transition-colors hover:border-border-strong hover:text-text sm:inline-flex"
            aria-label="Command menu K"
            title="Command menu (⌘K / Ctrl K)"
            aria-keyshortcuts="Meta+K Control+K"
          >
            <Command className="size-3" aria-hidden="true" />K
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => menuRef.current?.showModal()}
            className="inline-flex size-9 items-center justify-center rounded-full text-text-secondary hover:bg-bg-elevated hover:text-text lg:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
          >
            <Menu className="size-[18px]" aria-hidden="true" />
          </button>
        </div>

        {/* Scroll progress hairline along the bottom of the pill. */}
        <div
          ref={progressRef}
          aria-hidden="true"
          className={cn(
            'absolute inset-x-6 bottom-0 h-px origin-left bg-accent transition-opacity duration-500',
            condensed || !onHome ? 'opacity-70' : 'opacity-0',
          )}
          style={{ transform: 'scaleX(var(--progress, 0))' }}
        />
      </div>

      <dialog
        ref={menuRef}
        aria-label="Menu"
        className="pointer-events-auto m-0 mt-3 ml-auto mr-3 w-[min(22rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)] rounded-3xl border border-border bg-bg-card p-0 text-text shadow-[var(--shadow-float)]"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu()
        }}
      >
        <div className="flex items-center justify-between border-b hairline px-5 py-3">
          <span className="eyebrow">Menu</span>
          <button
            type="button"
            onClick={closeMenu}
            className="inline-flex size-9 items-center justify-center rounded-full text-text-secondary hover:bg-bg-elevated hover:text-text"
            aria-label="Close menu"
            autoFocus
          >
            <X className="size-[18px]" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mobile">
          <ul className="px-2 py-2">
            {SECTIONS.map((section, index) => (
              <li key={section.id}>
                <a
                  href={sectionHref(section.id)}
                  onClick={closeMenu}
                  className="flex items-baseline gap-3 rounded-2xl px-3 py-3 text-lg text-text hover:bg-bg-elevated"
                >
                  <span className="font-mono text-xs text-text-tertiary">{String(index + 1).padStart(2, '0')}</span>
                  <span className="font-display">{section.label}</span>
                </a>
              </li>
            ))}
            <li>
              <Link
                href="/work"
                onClick={closeMenu}
                className="flex items-baseline gap-3 rounded-2xl px-3 py-3 text-lg text-text hover:bg-bg-elevated"
              >
                <span className="font-mono text-xs text-text-tertiary">↗</span>
                <span className="font-display">All projects</span>
              </Link>
            </li>
          </ul>
        </nav>
        <div className="flex gap-2 border-t hairline p-4">
          <a
            href={links.resume}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-text text-sm font-medium text-bg"
          >
            Résumé
          </a>
          <button
            type="button"
            onClick={() => {
              closeMenu()
              openCommandPalette()
            }}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-border-strong text-sm"
          >
            <Command className="size-3.5" aria-hidden="true" /> Search
          </button>
        </div>
      </dialog>
    </header>
  )
}
