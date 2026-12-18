export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'theme'
export const THEME_COLORS: Record<Theme, string> = { dark: '#0a0a0b', light: '#f6f4ee' }

/**
 * Runs inline in <head> before first paint: stored choice, else OS
 * preference. Keep it tiny and dependency-free; it is a string on purpose.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}var d=document.documentElement;d.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'${THEME_COLORS.light}':'${THEME_COLORS.dark}')})()`

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

/** Flip the theme and remember the explicit choice. */
export function toggleTheme() {
  const next: Theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
  applyTheme(next)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next)
  } catch {
    // Storage unavailable (private mode): the choice lasts for this page view.
  }
}

/** Follow OS changes until the visitor has made an explicit choice. */
export function followSystemTheme(): () => void {
  const query = window.matchMedia('(prefers-color-scheme: light)')
  const onChange = (event: MediaQueryListEvent) => {
    if (!storedTheme()) applyTheme(event.matches ? 'light' : 'dark')
  }
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
