import { expect, test, type Page } from './fixtures'

const CYRILLIC = /[А-Яа-яІіЇїЄєҐґ]/

const switchTo = (page: Page, lang: 'uk' | 'en') =>
  page.getByRole('group', { name: /Мова інтерфейсу|Interface language/ }).getByRole('button', { name: lang === 'en' ? 'English' : 'Українська' }).click()

/** Visible text plus accessible names of the page. */
const pageText = (page: Page) =>
  page.evaluate(() => {
    const names = [...document.querySelectorAll('[aria-label],[placeholder],[title],img[alt]')].map(
      (el) => el.getAttribute('aria-label') ?? el.getAttribute('placeholder') ?? el.getAttribute('title') ?? el.getAttribute('alt') ?? '',
    )
    // the language buttons are deliberately named in their own language
    return [document.body.innerText, ...names.filter((n) => n !== 'Українська')].join('\n')
  })

test('the language switch translates the interface and persists', async ({ page }) => {
  await page.goto('/#/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'uk')
  await switchTo(page, 'en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('tab', { name: 'Telescope finder' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('tab', { name: 'Eyepiece simulator' })).toBeVisible()
  await switchTo(page, 'uk')
  await expect(page.getByRole('tab', { name: 'Симулятор окуляра' })).toBeVisible()
})

for (const route of ['/#/', '/#/recommender', '/#/simulator', '/#/simulator?o=moon', '/#/simulator?o=m57', '/#/tonight', '/#/learn', '/#/sources', '/#/method']) {
  test(`no Ukrainian text left in English mode: ${route}`, async ({ page }) => {
    await page.goto(route)
    await switchTo(page, 'en')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await page.waitForLoadState('networkidle')
    expect(CYRILLIC.exec(await pageText(page))?.input.split('\n').filter((l) => CYRILLIC.test(l))).toBeUndefined()
  })
}

test('English mode: learn sections, quiz results and comparison are fully translated', async ({ page }) => {
  await page.goto('/#/learn')
  await switchTo(page, 'en')
  for (const name of ['First night', 'Collimation', 'Glossary', 'Useful resources']) {
    await page.getByRole('group', { name: 'Guide sections' }).getByRole('button', { name, exact: true }).click()
    expect(await pageText(page)).not.toMatch(CYRILLIC)
  }

  await page.goto('/#/recommender')
  for (const answer of [/Private yard/, /Universal/, /Take it out/]) await page.getByRole('button', { name: answer }).click()
  await expect(page.getByRole('heading', { name: /Recommended telescope/ }).first()).toBeVisible()
  await page.getByText('Why not the other telescopes in the catalog').click()
  expect(await pageText(page)).not.toMatch(CYRILLIC)
})

test('English mode shows tonight times and city names in English', async ({ page }) => {
  await page.goto('/#/tonight')
  await switchTo(page, 'en')
  await page.getByLabel('Date', { exact: true }).fill('2026-12-21')
  await expect(page.getByRole('listitem').filter({ hasText: 'M42 Orion' })).toContainText('Well visible')
  await expect(page.getByLabel('City', { exact: true })).toContainText('Kyiv')
})

test('the English dictionary is fetched only when English is chosen', async ({ page }) => {
  const chunks: string[] = []
  page.on('request', (r) => /\/assets\/en-[^/]+\.js$/.test(r.url()) && chunks.push(r.url()))
  await page.goto('/#/')
  await page.waitForLoadState('networkidle')
  expect(chunks).toHaveLength(0)
  await switchTo(page, 'en')
  await expect(page.getByRole('tab', { name: 'Telescope finder' })).toBeVisible()
  expect(chunks).toHaveLength(1)
  await page.reload()
  await expect(page.getByRole('tab', { name: 'Telescope finder' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('the page never shows Ukrainian text while the English dictionary loads', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('asg.lang.v1', JSON.stringify('en')))
  await page.route(/\/assets\/en-[^/]+\.js$/, async (route) => {
    await new Promise((r) => setTimeout(r, 400))
    await route.continue()
  })
  await page.goto('/#/')
  await expect(page.getByRole('tab', { name: 'Telescope finder' })).toBeVisible()
  expect(await page.evaluate(() => document.body.innerText)).not.toMatch(/Підбір телескопа/)
})
