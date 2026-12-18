import { expect, isMobile, setTheme, test } from './fixtures'

test.describe('theme', () => {
  test('toggle persists across reloads and is applied before hydration', async ({ page }) => {
    await setTheme(page, 'dark')
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.getByRole('button', { name: 'Toggle colour theme' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light')

    // The inline head script must set the stored theme before any React code
    // runs: read it as soon as the DOM is parsed.
    const page2 = await page.context().newPage()
    await page2.goto('/', { waitUntil: 'domcontentloaded' })
    expect(await page2.evaluate(() => document.documentElement.dataset.theme)).toBe('light')
  })

  test('follows the OS preference when nothing is stored', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'light' })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await context.close()
  })
})

test.describe('navigation', () => {
  test('desktop nav scrolls to sections and marks the active one', async ({ page }) => {
    test.skip(isMobile(page), 'desktop navigation only')
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Primary' })
    await nav.getByRole('link', { name: 'Experience' }).click()
    await expect(page).toHaveURL(/#experience$/)
    await expect(page.locator('#experience')).toBeInViewport()
    await expect(nav.getByRole('link', { name: 'Experience' })).toHaveAttribute('aria-current', 'location')
  })

  test('mobile menu opens, traps focus, closes on Escape and navigates', async ({ page }) => {
    test.skip(!isMobile(page), 'mobile menu only')
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('button', { name: 'Close menu' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()

    await page.getByRole('button', { name: 'Open menu' }).click()
    await menu.getByRole('link', { name: /Research/ }).click()
    await expect(menu).toBeHidden()
    await expect(page).toHaveURL(/#research$/)
  })

  test('case-study cards link to their pages', async ({ page }) => {
    await page.goto('/')
    await page.locator('#work').getByRole('link', { name: 'EvalForge', exact: true }).click()
    await expect(page).toHaveURL(/\/work\/evalforge$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('EvalForge')
  })
})

test.describe('command palette', () => {
  test('opens with the keyboard, filters, and routes to a case study', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k')
    const palette = page.getByRole('dialog', { name: 'Command menu' })
    await expect(palette).toBeVisible()
    const input = palette.getByRole('combobox')
    await expect(input).toBeFocused()
    await input.fill('fast when')
    await expect(palette.getByRole('option')).toHaveCount(1)
    await expect(palette.getByRole('option').first()).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/work\/fast-when-certain$/)
    await expect(palette).toBeHidden()
  })

  test('arrow keys move the selection and Escape closes', async ({ page }) => {
    await page.goto('/work')
    await page.waitForLoadState('networkidle')
    await page.keyboard.press('Control+k')
    const palette = page.getByRole('dialog', { name: 'Command menu' })
    await expect(palette).toBeVisible()
    const options = palette.getByRole('option')
    await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowDown')
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    await expect(palette).toBeHidden()
  })
})

test.describe('case study', () => {
  test('table of contents tracks the section in view', async ({ page }) => {
    test.skip(isMobile(page), 'the TOC is shown from lg up')
    await page.goto('/work/rootline')
    const toc = page.getByRole('navigation', { name: 'On this page' })
    await toc.getByRole('link', { name: /Evaluation/ }).click()
    await expect(toc.getByRole('link', { name: /Evaluation/ })).toHaveAttribute('aria-current', 'location')
  })

  test('metric disclosure explains the measurement and links the source', async ({ page }) => {
    await page.goto('/work/rootline')
    const first = page.getByText('How this was measured').first()
    await first.click()
    const source = page.getByRole('link', { name: /Rootline README · Results/ }).first()
    await expect(source).toBeVisible()
    await expect(source).toHaveAttribute('href', /github\.com\/AbhilashSomigari\/rootline\/blob\/main\/README\.md#results/)
  })

  test('architecture diagram reveals a component on selection', async ({ page }) => {
    await page.goto('/work/rootline')
    const gate = page.getByRole('button', { name: /Human approval/ })
    await gate.click()
    await expect(gate).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText(/atomic compare-and-set, so an approval executes at most once/)).toBeVisible()
    await page.getByRole('button', { name: 'Show all' }).click()
    await expect(page.getByText(/Request, error and latency series per service/)).toBeVisible()
  })

  test('confidence instrument recomputes speed from the inlier ratio', async ({ page }) => {
    await page.goto('/work/fast-when-certain')
    await page.waitForLoadState('networkidle')
    const slider = page.getByLabel(/Scan inlier ratio/)
    const value = (term: string) => page.locator('dt', { hasText: term }).locator('xpath=following-sibling::dd[1]')
    // Retry the fill: on slow engines it can land before hydration attaches handlers.
    const setRatio = async (ratio: string, confidence: string, speed: RegExp) =>
      expect(async () => {
        await slider.fill(ratio)
        await expect(value('Confidence')).toHaveText(confidence, { timeout: 1_000 })
        await expect(value('Target speed')).toHaveText(speed, { timeout: 1_000 })
      }).toPass()
    await setRatio('0.2', '0.00', /^0\.80/)
    await setRatio('0.45', '0.50', /^1\.42/)
    await setRatio('0.9', '1.00', /^2\.04/)
  })

  test('work index filters by area', async ({ page }) => {
    await page.goto('/work')
    const rows = page.locator('main ul').last().locator(':scope > li')
    const all = await rows.count()
    await page.getByRole('button', { name: 'Robotics' }).click()
    await expect(page.getByRole('button', { name: 'Robotics' })).toHaveAttribute('aria-pressed', 'true')
    await expect(rows).toHaveCount(1)
    await page.getByRole('button', { name: 'All' }).click()
    await expect(rows).toHaveCount(all)
  })
})

test.describe('reduced motion', () => {
  test('nothing is left hidden and the trace is complete', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo({ top: y, behavior: 'instant' })
        await new Promise((resolve) => setTimeout(resolve, 20))
      }
    })
    await expect(page.locator('.reveal-hidden')).toHaveCount(0)
    const opacity = await page.locator('.trace-row').last().evaluate((el) => getComputedStyle(el).opacity)
    expect(Number(opacity)).toBe(1)
  })
})
