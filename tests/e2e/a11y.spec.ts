import AxeBuilder from '@axe-core/playwright'
import { ROUTES, expect, setTheme, test } from './fixtures'

for (const theme of ['dark', 'light'] as const) {
  for (const route of ROUTES) {
    test(`${route} has no serious axe violations (${theme})`, async ({ page }) => {
      await setTheme(page, theme)
      await page.goto(route)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      // Reveal everything below the fold so it is checked in its final state.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(
        serious,
        serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join(', ')}`).join('\n'),
      ).toEqual([])
    })
  }
}
