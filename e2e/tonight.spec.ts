import { expect, test } from './fixtures'
import { tab } from './helpers'

/** Local calendar day, shifted by `offset` days (the page itself uses local dates). */
const isoDay = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#/tonight')
  await expect(page.getByRole('heading', { name: 'Що видно сьогодні', level: 2 })).toBeVisible()
})

test('tab and home card lead to the page', async ({ page }) => {
  await expect(tab(page, 'Що видно сьогодні')).toHaveAttribute('aria-selected', 'true')
  await page.goto('/')
  await page.getByRole('button', { name: /Що дивитися/ }).click()
  await expect(page.locator('#panel-tonight')).toBeVisible()
})

test('winter evening shows Orion, summer hides it', async ({ page }) => {
  const orion = page.getByRole('listitem').filter({ hasText: 'M42 Оріон' })
  await page.getByLabel('Дата', { exact: true }).fill('2026-12-21')
  await expect(orion).toContainText('Добре видно')
  await page.getByLabel('Дата', { exact: true }).fill('2026-06-21')
  await expect(orion).not.toContainText('Добре видно')
})

test('opening an object in the simulator applies the city sky', async ({ page }) => {
  await page.getByLabel('Місто', { exact: true }).selectOption('Рівне')
  await page.getByLabel('Дата', { exact: true }).fill('2026-12-21')
  await page.getByRole('button', { name: 'Показати в симуляторі: Юпітер' }).click()
  await expect(page).toHaveURL(/#\/simulator\?.*o=jupiter/)
  await expect(page).toHaveURL(/b=7/)
})

test('only Ukrainian cities are offered', async ({ page }) => {
  const options = await page.getByLabel('Місто', { exact: true }).locator('option').allTextContents()
  expect(options.length).toBeGreaterThan(15)
  for (const foreign of ['Варшава', 'Берлін', 'Прага', 'Лондон']) expect(options).not.toContain(foreign)
  expect(options).toContain('Київ')
})

test('cloud cover for the night is shown with a verdict', async ({ page }) => {
  await page.getByLabel('Дата', { exact: true }).fill(isoDay(1))
  const result = page.getByTestId('cloud-result')
  await expect(result).toContainText('У середньому 30%')
  await expect(result).toContainText('Мінлива хмарність')
})

test('cloud cover explains when the date is outside the forecast range', async ({ page }) => {
  await page.getByLabel('Дата', { exact: true }).fill('2020-01-15')
  await expect(page.getByText(/Прогноз хмарності доступний приблизно на 2 тижні/)).toBeVisible()
  await expect(page.getByTestId('cloud-result')).toHaveCount(0)
})

test('cloud cover failure shows a message instead of breaking the page', async ({ page }) => {
  await page.route('https://api.open-meteo.com/**', (route) => route.abort())
  await page.getByLabel('Дата', { exact: true }).fill(isoDay(1))
  await expect(page.getByText(/Не вдалося завантажити прогноз хмарності/)).toBeVisible()
  await expect(page.getByRole('listitem').filter({ hasText: 'Юпітер' })).toBeVisible()
})

test('weather request carries only coordinates', async ({ page }) => {
  const request = page.waitForRequest((r) => r.url().startsWith('https://api.open-meteo.com/'))
  await page.getByLabel('Дата', { exact: true }).fill(isoDay(1))
  const url = new URL((await request).url())
  expect([...url.searchParams.keys()].sort()).toEqual(['end_date', 'hourly', 'latitude', 'longitude', 'start_date', 'timezone'])
  expect(Number(url.searchParams.get('latitude'))).toBeCloseTo(50.45, 1)
})

test('links to Windy and the light pollution map use the city coordinates', async ({ page }) => {
  await page.getByLabel('Місто', { exact: true }).selectOption('Львів')
  await expect(page.getByRole('link', { name: /Хмари на Windy/ })).toHaveAttribute('href', /windy\.com\/49\.84\/24\.03/)
  await expect(page.getByRole('link', { name: /Світлове забруднення місця/ })).toHaveAttribute('href', /lat=49\.84&lon=24\.03/)
})
