import { ROUTES, expect, test } from './fixtures'

for (const route of ROUTES) {
  test(`${route} renders with one h1, metadata and no console errors`, async ({ page, consoleErrors }) => {
    const response = await page.goto(route)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page).toHaveTitle(/Abhilash|Somigari/)
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toMatch(/^https?:\/\//)
    expect(await page.locator('meta[property="og:image"]').first().getAttribute('content')).toBeTruthy()
    await page.waitForLoadState('networkidle')
    expect(consoleErrors, consoleErrors.join('\n')).toEqual([])
  })
}

test('unknown routes render the 404 page', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('No evidence')
  await expect(page.locator('main').getByRole('link', { name: 'All projects' })).toBeVisible()
})

test('résumé shortcut redirects to the hashed PDF', async ({ request }) => {
  const response = await request.get('/resume', { maxRedirects: 0 })
  expect([307, 308]).toContain(response.status())
  expect(response.headers()['location']).toMatch(/\/resume\.pdf\?v=[0-9a-f]{10}$/)
  const pdf = await request.get('/resume.pdf')
  expect(pdf.headers()['content-type']).toContain('application/pdf')
})

test('sitemap and robots list the canonical routes', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const route of ROUTES.filter((r) => r !== '/')) expect(sitemap).toContain(route)
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Sitemap:')
})

test('every external link opens safely in a new tab', async ({ page }) => {
  await page.goto('/work/rootline')
  const external = page.locator('a[target="_blank"]')
  const count = await external.count()
  expect(count).toBeGreaterThan(3)
  for (let i = 0; i < count; i++) {
    expect(await external.nth(i).getAttribute('rel')).toContain('noopener')
  }
})
