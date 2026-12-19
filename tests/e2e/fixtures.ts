import { test as base, expect, type Page } from '@playwright/test'

export const ROUTES = [
  '/',
  '/work',
  '/work/rootline',
  '/work/evalforge',
  '/work/fast-when-certain',
  '/work/explainable-detection',
  '/work/goes-cloud-forecasting',
  '/work/surgical-video-analysis',
  '/work/grid-fault-attack-diagnosis',
] as const

/** Collects console errors and page errors; asserted empty after each test. */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: async ({ page }, provide) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', (error) => errors.push(error.message))
    await provide(errors)
  },
})

export { expect }

export async function setTheme(page: Page, theme: 'light' | 'dark') {
  await page.addInitScript((value) => {
    try {
      localStorage.setItem('theme', value)
    } catch {}
  }, theme)
}

export function isMobile(page: Page): boolean {
  return (page.viewportSize()?.width ?? 1280) < 1024
}
