import { test } from '@playwright/test'

// Full-page screenshots for human review (not pixel assertions). Run with:
//   SCREENSHOTS=1 npx playwright test screenshots --project=chromium
const WIDTHS = [390, 768, 1440]
const PAGES = [
  '/',
  '/work',
  '/work/rootline',
  '/work/evalforge',
  '/work/fast-when-certain',
  '/work/goes-cloud-forecasting',
  '/work/explainable-detection',
  '/work/surgical-video-analysis',
  '/work/grid-fault-attack-diagnosis',
  '/404',
]

test.skip(!process.env.SCREENSHOTS, 'set SCREENSHOTS=1 to capture review screenshots')

for (const theme of ['dark', 'light'] as const) {
  for (const width of WIDTHS) {
    for (const path of PAGES) {
      test(`${theme} ${width}px ${path}`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' })
        const page = await context.newPage()
        await page.goto(path, { waitUntil: 'networkidle' })
        const name = path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')
        await page.screenshot({ path: `test-results/screens/${theme}-${width}-${name}.png`, fullPage: true })
        await context.close()
      })
    }
  }
}

// RexoN: the launcher, and the panel after one answer, per theme and width.
for (const theme of ['dark', 'light'] as const) {
  for (const width of [390, 1440]) {
    test(`${theme} ${width}px rexon`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' })
      const page = await context.newPage()
      await page.goto('/', { waitUntil: 'networkidle' })
      await page.screenshot({ path: `test-results/screens/${theme}-${width}-rexon-launcher.png` })
      await page.getByRole('button', { name: 'Ask RexoN' }).click()
      await page.getByRole('dialog', { name: 'RexoN' }).waitFor()
      await page.screenshot({ path: `test-results/screens/${theme}-${width}-rexon-empty.png` })
      await page.getByRole('button', { name: 'What is Rootline?' }).click()
      await page.getByRole('list', { name: 'Follow-up questions' }).waitFor()
      await page.screenshot({ path: `test-results/screens/${theme}-${width}-rexon-answer.png` })
      await context.close()
    })
  }
}
