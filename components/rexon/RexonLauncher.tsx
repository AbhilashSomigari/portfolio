'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { OPEN_REXON_EVENT } from '@/components/layout/events'
import { RexonMark } from './RexonMark'
import { PANEL_FRAME } from './frame'

// The chat itself is a separate chunk, fetched the first time a visitor
// points at, focuses or opens RexoN, so pages carry only this button.
const loadPanel = () => import('./RexonPanel')
const RexonPanel = dynamic(() => loadPanel().then((m) => m.RexonPanel), {
  ssr: false,
  // A first tap on a phone (no hover to preload on) shows the frame at once.
  loading: () => (
    <div className={`${PANEL_FRAME} rexon-in grid place-items-center`} aria-hidden="true">
      <RexonMark orbit className="size-10 text-fg" />
    </div>
  ),
})

/** Floating "Ask RexoN" button, bottom-right on every page. */
export function RexonLauncher() {
  const [open, setOpen] = useState(false)
  const [offline, setOffline] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  const show = useCallback(() => setOpen(true), [])
  const close = useCallback(() => {
    setOpen(false)
    requestAnimationFrame(() => button.current?.focus())
  }, [])

  useEffect(() => {
    window.addEventListener(OPEN_REXON_EVENT, show)
    return () => window.removeEventListener(OPEN_REXON_EVENT, show)
  }, [show])

  if (offline && !open) return null

  return (
    <div data-rexon="">
      {open ? null : (
        <button
          ref={button}
          type="button"
          onPointerEnter={() => void loadPanel()}
          onPointerDown={() => void loadPanel()}
          onFocus={() => void loadPanel()}
          onClick={show}
          aria-haspopup="dialog"
          className="rexon-launcher fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 inline-flex h-12 items-center gap-2.5 rounded-full border border-line-strong bg-surface/90 pl-3 pr-3 text-[0.9rem] font-medium text-fg shadow-[var(--shadow-float)] backdrop-blur-xl transition-colors hover:border-accent sm:pr-4"
        >
          <RexonMark orbit className="size-7" />
          <span className="max-sm:sr-only">Ask RexoN</span>
        </button>
      )}
      {open ? <RexonPanel onClose={close} onOffline={() => setOffline(true)} /> : null}
    </div>
  )
}
