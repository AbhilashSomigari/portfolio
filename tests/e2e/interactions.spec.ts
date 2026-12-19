import { ROUTES, expect, isMobile, setTheme, test } from './fixtures'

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

  test('metric source disclosure links the file it came from', async ({ page }) => {
    await page.goto('/work/rootline')
    await page.getByRole('list', { name: 'Headline results' }).getByText('Source').first().click()
    const source = page.getByRole('link', { name: /Rootline README · Results/ }).first()
    await expect(source).toBeVisible()
    await expect(source).toHaveAttribute('href', /github\.com\/AbhilashSomigari\/rootline\/blob\/main\/README\.md#results/)
  })

  test('architecture diagram shows a component on selection', async ({ page }) => {
    await page.goto('/work/rootline')
    await page.waitForLoadState('networkidle')
    const gate = page.getByRole('button', { name: 'Human approval' })
    await expect(async () => {
      await gate.click()
      await expect(gate).toHaveAttribute('aria-pressed', 'true', { timeout: 1_000 })
    }).toPass()
    await expect(page.getByText(/atomic compare-and-set, so an approval executes at most once/)).toBeVisible()
    await page.getByRole('button', { name: 'Prometheus metrics' }).click()
    await expect(page.getByText(/Request, error and latency series per service/)).toBeVisible()
  })

  test('header links the code and the LinkedIn post', async ({ page }) => {
    await page.goto('/work/evalforge')
    await expect(page.getByRole('link', { name: /View the code/ })).toHaveAttribute('href', 'https://github.com/AbhilashSomigari/evalforge')
    await expect(page.getByRole('link', { name: /LinkedIn post/ })).toHaveAttribute(
      'href',
      /^https:\/\/www\.linkedin\.com\/posts\/abhilashreddysomigari_[\w-]+\/$/,
    )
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

  test('work index lists every case study, project and repo', async ({ page }) => {
    await page.goto('/work')
    await expect(page.getByRole('heading', { name: /^Systems/ })).toBeVisible()
    await expect(page.getByRole('heading', { name: /^Research/ })).toBeVisible()
    for (const slug of [
      'rootline',
      'evalforge',
      'fast-when-certain',
      'goes-cloud-forecasting',
      'explainable-detection',
      'surgical-video-analysis',
      'grid-fault-attack-diagnosis',
    ]) {
      await expect(page.locator(`main a[href="/work/${slug}"]`).first()).toBeVisible()
    }
    await expect(page.getByRole('heading', { name: /Smaller projects/ })).toBeVisible()
  })
})

test.describe('home', () => {
  test('main project tiles link code, LinkedIn posts and case studies', async ({ page }) => {
    await page.goto('/')
    const work = page.locator('#work')
    await expect(work.getByRole('link', { name: /Code for Rootline on GitHub/ })).toHaveAttribute('href', 'https://github.com/AbhilashSomigari/rootline')
    await expect(work.getByRole('link', { name: /Post about .* on LinkedIn/ })).toHaveCount(3)
    await expect(work.getByRole('link', { name: /Case study\s*:\s*GOES-16/ })).toHaveAttribute('href', '/work/goes-cloud-forecasting')
  })

  test('every headline number has a source', async ({ page }) => {
    await page.goto('/')
    const stats = page.getByRole('list', { name: 'By the numbers' }).locator(':scope > li')
    await expect(stats).toHaveCount(6)
    await stats.first().getByText('Source').click()
    await expect(stats.first().getByRole('link').first()).toBeVisible()
  })

  test('footer map is a lazy, titled OpenStreetMap embed', async ({ page }) => {
    await page.goto('/')
    const map = page.locator('footer iframe')
    await expect(map).toHaveAttribute('title', 'Map of Morgantown, West Virginia')
    await expect(map).toHaveAttribute('loading', 'lazy')
    await expect(map).toHaveAttribute('src', /^https:\/\/www\.openstreetmap\.org\/export\/embed\.html\?/)
  })

  test('animations run only while on screen', async ({ page }) => {
    await page.goto('/')
    const status = page.locator('#work').getByText(/● (passed|running)/)
    // Below the fold the replay stays on its finished frame.
    await expect(status).not.toBeInViewport()
    await page.waitForTimeout(1200)
    await expect(status).toHaveText('● passed')
    // On screen it starts replaying the run.
    await status.scrollIntoViewIfNeeded()
    await expect(status).toHaveText('● running', { timeout: 5_000 })
  })

  test('the hero console holds the finished run, then replays it', async ({ page }) => {
    await page.goto('/')
    const status = page.locator('#hero-title').locator('xpath=ancestor::section').getByText(/● (resolved|running)/)
    await expect(status).toHaveText('● resolved')
    await status.scrollIntoViewIfNeeded()
    await expect(status).toHaveText('● running', { timeout: 10_000 })
  })

  test('research shows the research case studies and the B.Tech paper', async ({ page }) => {
    await page.goto('/')
    const research = page.locator('#research')
    await expect(research.getByRole('link', { name: /Read the case study\s*:\s*Surgical Video Analysis/ })).toHaveAttribute(
      'href',
      '/work/surgical-video-analysis',
    )
    await expect(research.getByText('Manuscript in preparation', { exact: true })).toBeVisible()
    await expect(research.getByRole('link', { name: /Read the case study\s*:\s*Grid Fault vs\. Attack Diagnosis/ })).toHaveAttribute(
      'href',
      '/work/grid-fault-attack-diagnosis',
    )
    await expect(research.getByText('Unpublished research', { exact: true })).toBeVisible()
    await expect(research.getByRole('link', { name: /Read the paper/ })).toHaveAttribute(
      'href',
      'https://historymedjournal.com/index.php/medicine/article/view/750',
    )
    await expect(page.locator('#experience')).not.toContainText('Smart Interviews')
  })

  test('contact lists email and phone', async ({ page }) => {
    await page.goto('/')
    const contact = page.locator('#contact')
    await expect(contact.getByRole('link', { name: 'abhilashreddysomigari@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:abhilashreddysomigari@gmail.com',
    )
    await expect(contact.getByRole('link', { name: '+1 (681) 209-1760' })).toHaveAttribute('href', 'tel:+16812091760')
  })

  test('no page scrolls sideways', async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, route).toBeLessThanOrEqual(0)
    }
  })
})

test.describe('reduced motion', () => {
  test('nothing is left hidden and the eval replay is complete', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo({ top: y, behavior: 'instant' })
        await new Promise((resolve) => setTimeout(resolve, 20))
      }
    })
    await expect(page.locator('[data-fig="armed"]')).toHaveCount(0)
    await expect(page.locator('#work').getByText('exit 0 · merge allowed')).toBeVisible()
    await expect(page.getByText(/benchmark\s+93\.3% top-1 vs 30\.0% alert-only/)).toBeVisible()
    await expect(page.getByText('● resolved')).toBeVisible()
    const opacity = await page
      .locator('#experience article')
      .last()
      .evaluate((el) => getComputedStyle(el).opacity)
    expect(Number(opacity)).toBe(1)
  })
})
