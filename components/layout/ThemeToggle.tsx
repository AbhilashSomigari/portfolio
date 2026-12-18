'use client'

import { useEffect } from 'react'
import { Moon, Sun } from 'lucide-react'
import { followSystemTheme, toggleTheme } from '@/lib/theme'

/** Both icons render; CSS picks one from data-theme, so the prerendered
 *  markup never depends on browser state. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  useEffect(() => followSystemTheme(), [])

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex size-9 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text ${className}`}
      aria-label="Toggle colour theme"
      title="Toggle colour theme"
    >
      <Sun className="hidden size-[18px] dark:block" aria-hidden="true" />
      <Moon className="block size-[18px] dark:hidden" aria-hidden="true" />
    </button>
  )
}
