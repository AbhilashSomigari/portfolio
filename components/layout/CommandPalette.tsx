'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowRight, Copy, CornerDownLeft, FileText, Hash, MessageCircle, Moon, Search } from 'lucide-react'
import { links } from '@/content/links'
import { SECTIONS } from '@/lib/site'
import { toggleTheme } from '@/lib/theme'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/BrandIcons'
import { OPEN_PALETTE_EVENT, OPEN_REXON_EVENT } from './events'

interface Item {
  id: string
  group: 'Jump to' | 'Case studies' | 'Actions'
  label: string
  hint?: string
  keywords?: string
  icon: ReactNode
  run: () => void | Promise<void>
}

/**
 * ⌘K / Ctrl+K command menu. A native modal <dialog> provides the focus trap,
 * Esc-to-close and inert background; the input is an ARIA combobox that
 * controls the listbox of results.
 */
/** The slice of a case study the palette needs; keeps full content out of the client bundle. */
export interface PaletteCaseStudy {
  slug: string
  title: string
  kicker: string
  keywords: string
}

export function CommandPalette({ caseStudies }: { caseStudies: PaletteCaseStudy[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const dialogId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [status, setStatus] = useState('')
  const listId = useId()

  // The dialog is looked up by id inside handlers (never during render), so
  // the command closures below stay plain functions.
  const getDialog = useCallback(
    () => document.getElementById(dialogId) as HTMLDialogElement | null,
    [dialogId],
  )
  const close = useCallback(() => getDialog()?.close(), [getDialog])

  const show = useCallback(() => {
    const dialog = getDialog()
    if (!dialog || dialog.open) return
    setQuery('')
    setActiveIndex(0)
    setStatus('')
    dialog.showModal()
    setOpen(true)
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [getDialog])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (getDialog()?.open) close()
        else show()
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_PALETTE_EVENT, show)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_PALETTE_EVENT, show)
    }
  }, [show, close, getDialog])

  const goToSection = useCallback(
    (id: string) => {
      close()
      if (pathname === '/') {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        history.replaceState(null, '', `#${id}`)
      } else {
        router.push(`/#${id}`)
      }
    },
    [close, pathname, router],
  )

  const items = useMemo<Item[]>(
    () => [
      ...SECTIONS.map<Item>((section) => ({
        id: `section-${section.id}`,
        group: 'Jump to',
        label: section.label,
        icon: <Hash className="size-4" aria-hidden="true" />,
        run: () => goToSection(section.id),
      })),
      ...caseStudies.map<Item>((study) => ({
        id: `case-${study.slug}`,
        group: 'Case studies',
        label: study.title,
        hint: study.kicker,
        keywords: study.keywords,
        icon: <ArrowRight className="size-4" aria-hidden="true" />,
        run: () => {
          close()
          router.push(`/work/${study.slug}`)
        },
      })),
      {
        id: 'all-work',
        group: 'Case studies',
        label: 'All projects',
        hint: 'Index with filters',
        icon: <ArrowRight className="size-4" aria-hidden="true" />,
        run: () => {
          close()
          router.push('/work')
        },
      },
      {
        id: 'ask-rexon',
        group: 'Actions',
        label: 'Ask RexoN',
        hint: 'Chat about Abhilash’s work',
        keywords: 'chat assistant bot ai question ask rexon',
        icon: <MessageCircle className="size-4" aria-hidden="true" />,
        run: () => {
          close()
          window.dispatchEvent(new Event(OPEN_REXON_EVENT))
        },
      },
      {
        id: 'copy-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: links.email,
        keywords: 'contact mail',
        icon: <Copy className="size-4" aria-hidden="true" />,
        run: async () => {
          try {
            await navigator.clipboard.writeText(links.email)
            setStatus(`Copied ${links.email}`)
          } catch {
            setStatus(`Email: ${links.email}`)
          }
        },
      },
      {
        id: 'resume',
        group: 'Actions',
        label: 'Open résumé (PDF)',
        keywords: 'resume cv pdf',
        icon: <FileText className="size-4" aria-hidden="true" />,
        run: () => {
          close()
          window.open(links.resume, '_blank', 'noopener')
        },
      },
      {
        id: 'github',
        group: 'Actions',
        label: 'GitHub profile',
        hint: `@${links.githubHandle}`,
        icon: <GitHubIcon className="size-4" />,
        run: () => {
          close()
          window.open(links.github, '_blank', 'noopener')
        },
      },
      {
        id: 'linkedin',
        group: 'Actions',
        label: 'LinkedIn profile',
        icon: <LinkedInIcon className="size-4" />,
        run: () => {
          close()
          window.open(links.linkedin, '_blank', 'noopener')
        },
      },
      {
        id: 'theme',
        group: 'Actions',
        label: 'Toggle light / dark theme',
        keywords: 'dark mode light mode appearance',
        icon: <Moon className="size-4" aria-hidden="true" />,
        run: () => toggleTheme(),
      },
    ],
    [caseStudies, close, goToSection, router],
  )

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) =>
      `${item.label} ${item.hint ?? ''} ${item.keywords ?? ''} ${item.group}`.toLowerCase().includes(q),
    )
  }, [items, query])

  const safeIndex = Math.min(activeIndex, Math.max(results.length - 1, 0))
  const activeItem = results[safeIndex]

  useEffect(() => {
    if (!activeItem) return
    document.getElementById(`${listId}-${activeItem.id}`)?.scrollIntoView({ block: 'nearest' })
  }, [activeItem, listId])

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((safeIndex + 1) % Math.max(results.length, 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((safeIndex - 1 + results.length) % Math.max(results.length, 1))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(Math.max(results.length - 1, 0))
    } else if (event.key === 'Enter' && activeItem) {
      event.preventDefault()
      void activeItem.run()
    }
  }

  let lastGroup = ''

  return (
    <dialog
      id={dialogId}
      aria-label="Command menu"
      onClose={() => setOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      className="m-0 mx-auto mt-[12vh] w-[min(36rem,calc(100vw-1.5rem))] overflow-visible bg-transparent p-0 text-fg"
    >
      {open ? (
        <div
          className="palette-in overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-float)]"
        >
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="size-4 shrink-0 text-fg-3" aria-hidden="true" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={onKeyDown}
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={activeItem ? `${listId}-${activeItem.id}` : undefined}
              aria-autocomplete="list"
              aria-label="Search sections, case studies and actions"
              placeholder="Search sections, case studies, actions…"
              className="h-14 w-full bg-transparent text-[0.95rem] text-fg outline-none placeholder:text-fg-3"
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[0.65rem] text-fg-3 sm:block">
              esc
            </kbd>
          </div>

          <ul id={listId} role="listbox" aria-label="Results" className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
            {results.length === 0 ? (
              <li role="presentation" className="px-3 py-8 text-center text-sm text-fg-3">
                Nothing matches “{query}”.
              </li>
            ) : null}
            {results.map((item, index) => {
              const showGroup = item.group !== lastGroup
              lastGroup = item.group
              const selected = index === safeIndex
              return (
                <li key={item.id} role="presentation">
                  {showGroup ? (
                    <div role="presentation" className="label px-3 pb-1.5 pt-3">
                      {item.group}
                    </div>
                  ) : null}
                  <div
                    id={`${listId}-${item.id}`}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={() => void item.run()}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                      selected ? 'bg-surface-2 text-fg' : 'text-fg-2'
                    }`}
                  >
                    <span className={selected ? 'text-accent' : 'text-fg-3'}>{item.icon}</span>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.hint ? (
                      <span className="hidden truncate text-[0.7rem] text-fg-3 sm:block">{item.hint}</span>
                    ) : null}
                    {selected ? <CornerDownLeft className="size-3.5 text-fg-3" aria-hidden="true" /> : null}
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[0.68rem] text-fg-3">
            <span>↑↓ to move · ↵ to select</span>
            <span role="status" aria-live="polite" className="text-accent">
              {status}
            </span>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
