import { expect, test } from '@playwright/test'

test('manifest and icons are served', async ({ page }) => {
  await page.goto('/')
  const href = await page.locator('link[rel=manifest]').getAttribute('href')
  const res = await page.request.get(href ?? '')
  expect(res.ok()).toBe(true)
  const manifest = await res.json()
  expect(manifest.name).toBe('astro-scope-guide')
  for (const icon of manifest.icons) expect((await page.request.get(`/${icon.src}`)).ok(), icon.src).toBe(true)
})

test('the app keeps working offline after the first visit', async ({ page, context }) => {
  await page.goto('/#/learn')
  await expect(page.getByRole('heading', { name: 'Довідник', level: 2 })).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // wait until the worker controls the page, then cache what the next load needs
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Довідник', level: 2 })).toBeVisible()

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Довідник', level: 2 })).toBeVisible()
  await page.getByRole('button', { name: 'Словник', exact: true }).click()
  await expect(page.getByRole('term').first()).toBeVisible()
})

test('lazy chunks and photos load only when needed', async ({ page }) => {
  const urls: string[] = []
  page.on('request', (r) => urls.push(r.url()))
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  expect(urls.filter((u) => /TonightPage|LearnPage/.test(u))).toEqual([])
  expect(urls.filter((u) => /\/sky\//.test(u))).toEqual([])

  await page.goto('/#/simulator?o=moon')
  await expect(page.locator('canvas')).toBeVisible()
  await expect.poll(() => urls.filter((u) => /\/sky\/moon\.webp/.test(u)).length).toBeGreaterThan(0)
  expect(urls.filter((u) => /\/sky\/(m31|jupiter|saturn)/.test(u))).toEqual([])

  await page.goto('/#/tonight')
  await expect.poll(() => urls.filter((u) => /TonightPage/.test(u)).length).toBeGreaterThan(0)
})
