import { expect, test } from './fixtures'
import { tab } from './helpers'

test('home: title, four cards in header order, logo link', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('astro-scope-guide')
  const tabs = await page.getByRole('tablist', { name: 'Розділи' }).getByRole('tab').allTextContents()
  expect(tabs.map((t) => t.trim())).toEqual(['Підбір телескопа', 'Симулятор окуляра', 'Що видно сьогодні', 'Довідник'])
  const cards = await page.locator('#panel-home h3').allTextContents()
  expect(cards.slice(0, 4)).toEqual(tabs.map((t) => t.trim()))
  await expect(page.getByRole('link', { name: /на головну/ })).toHaveAttribute('href', '#/')
})

test('home card opens a section, logo returns home, browser Back works', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Відкрити симулятор/ }).click()
  await expect(page).toHaveURL(/#\/simulator(\?.*)?$/)
  await expect(tab(page, 'Симулятор окуляра')).toHaveAttribute('aria-selected', 'true')
  await page.getByRole('link', { name: /на головну/ }).click()
  await expect(page.locator('#panel-home')).toBeVisible()
  await page.goBack()
  await expect(page.locator('#panel-simulator')).toBeVisible()
})

test('deep links to sections and an unknown hash', async ({ page }) => {
  await page.goto('/#/recommender')
  await expect(page.locator('#panel-recommender')).toBeVisible()
  await page.goto('/#/simulator')
  await expect(page.locator('#panel-simulator')).toBeVisible()
  await page.goto('/#/щось-неіснуюче')
  await expect(page.locator('#panel-home')).toBeVisible()
})

test('only the active section tab is selected', async ({ page }) => {
  await page.goto('/#/recommender')
  await expect(tab(page, 'Підбір телескопа')).toHaveAttribute('aria-selected', 'true')
  await expect(tab(page, 'Симулятор окуляра')).toHaveAttribute('aria-selected', 'false')
})

test('the active tab is fully visible inside the tab bar on a phone', async ({ page }) => {
  for (const [route, name] of [
    ['/#/recommender', 'Підбір телескопа'],
    ['/#/simulator', 'Симулятор окуляра'],
    ['/#/tonight', 'Що видно сьогодні'],
    ['/#/learn', 'Довідник'],
  ] as const) {
    await page.goto(route)
    const nav = page.getByRole('tablist', { name: 'Розділи' })
    const active = nav.getByRole('tab', { name })
    await expect(active).toHaveAttribute('aria-selected', 'true')
    await expect
      .poll(async () => {
        const n = await nav.boundingBox()
        const a = await active.boundingBox()
        return !!n && !!a && a.x >= n.x - 1 && a.x + a.width <= n.x + n.width + 1
      })
      .toBe(true)
  }
})

test('switching tabs by tapping keeps the new tab in view', async ({ page }) => {
  await page.goto('/#/recommender')
  const nav = page.getByRole('tablist', { name: 'Розділи' })
  await nav.getByRole('tab', { name: 'Симулятор окуляра' }).click()
  await page.evaluate(() => (location.hash = '#/learn'))
  const active = nav.getByRole('tab', { name: 'Довідник' })
  await expect
    .poll(async () => {
      const n = await nav.boundingBox()
      const a = await active.boundingBox()
      return !!n && !!a && a.x >= n.x - 1 && a.x + a.width <= n.x + n.width + 1
    })
    .toBe(true)
})
