import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './fixtures'

// Redesign previews (temporary, until a direction is chosen).
const LOOKS = ['a', 'b', 'c', 'd'] as const
const ROUTES = ['/preview', ...LOOKS.flatMap((look) => [`/${look}`, `/${look}/work/rootline`])]

for (const route of ROUTES) {
  test(`preview ${route} renders, is noindex, and fits the viewport`, async ({ page, consoleErrors }) => {
    const response = await page.goto(route)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toBeVisible()
    expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('noindex')
    await page.waitForLoadState('networkidle')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, 'horizontal overflow').toBeLessThanOrEqual(0)
    expect(consoleErrors, consoleErrors.join('\n')).toEqual([])
  })

  test(`preview ${route} has no serious axe violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(
      serious,
      serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join(', ')}`).join('\n'),
    ).toEqual([])
  })
}

test('reduced motion: hero animations show a finished, static frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const look of ['a', 'c'] as const) {
    await page.goto(`/${look}`)
    const canvas = page.locator('section canvas').first()
    await expect(canvas).toBeVisible()
    // The static frame has real content: count non-transparent pixels.
    await expect
      .poll(() =>
        canvas.evaluate((el: HTMLCanvasElement) => {
          const data = el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data
          let painted = 0
          for (let i = 3; i < data.length; i += 4 * 16) if (data[i] > 0) painted++
          return painted
        }),
      )
      .toBeGreaterThan(200)
  }
  await page.goto('/b')
  await expect(page.getByText('eval gate   PASS')).toBeVisible()
  await page.goto('/d')
  const token = page.locator('.p-token').first()
  expect(await token.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
})

test('canvas animation stops when scrolled out of view', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'one engine is enough for the pause check')
  await page.goto('/a')
  await page.waitForTimeout(600)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(400)
  const snapshot = () => page.locator('section canvas').first().evaluate((el: HTMLCanvasElement) => el.toDataURL())
  const first = await snapshot()
  await page.waitForTimeout(700)
  expect(await snapshot()).toBe(first)
})

test('preview switcher and mode toggle work', async ({ page }) => {
  await page.goto('/c')
  await page.getByRole('link', { name: 'Next: Bento Studio' }).click()
  await expect(page).toHaveURL(/\/d$/)
  const root = page.locator('.p-root')
  await expect(root).toHaveAttribute('data-mode', 'light')
  await page.getByRole('button', { name: 'Toggle colour theme' }).click()
  await expect(root).toHaveAttribute('data-mode', 'dark')
})
