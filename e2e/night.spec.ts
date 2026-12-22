import { expect, test } from './fixtures'
import { tab } from './helpers'

test('night mode toggles the red filter and persists', async ({ page }) => {
  await page.goto('/#/simulator')
  const toggle = page.getByRole('button', { name: 'Нічний режим', exact: true })
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await expect(page.locator('html')).toHaveClass(/night/)
  expect(await page.locator('#root').evaluate((el) => getComputedStyle(el).filter)).toContain('night-red')
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/night/)
  await page.getByRole('button', { name: 'Нічний режим', exact: true }).click()
  await expect(page.locator('html')).not.toHaveClass(/night/)
})

test('keyboard shortcuts change the simulator and ignore typing', async ({ page }) => {
  await page.goto('/#/simulator?ap=130&fl=650&ep=25')
  const ap = page.getByRole('textbox', { name: /Апертура/ })
  const ep = page.getByRole('textbox', { name: /Фокус окуляра/ })
  await page.locator('body').press(']')
  await expect(ap).toHaveValue('140')
  await page.locator('body').press('[')
  await page.locator('body').press('[')
  await expect(ap).toHaveValue('120')
  await page.locator('body').press('+')
  await expect(ep).toHaveValue('24')
  await page.locator('body').press('-')
  await page.locator('body').press('-')
  await expect(ep).toHaveValue('26')
  // typing in a field must not trigger shortcuts
  await ap.focus()
  await ap.press(']')
  await ap.press('Escape')
  await expect(ap).toHaveValue('120')
  await page.getByLabel('Назва налаштування').fill('n+')
  await expect(page.locator('html')).not.toHaveClass(/night/)
})

test('shortcuts for the simulator do nothing on other sections', async ({ page }) => {
  await page.goto('/#/simulator?ap=130')
  await tab(page, 'Довідник').click()
  await page.locator('body').press(']')
  await tab(page, 'Симулятор окуляра').click()
  await expect(page.getByRole('textbox', { name: /Апертура/ })).toHaveValue('130')
})

test('page has description and social preview meta tags', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /телескопа/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\.png$/)
  const res = await page.request.get('/og.png')
  expect(res.ok()).toBe(true)
})

test('sources page credits every photo and library', async ({ page }) => {
  await page.goto('/#/learn')
  await page.getByRole('navigation', { name: 'Нижнє меню' }).getByRole('link', { name: 'Джерела й ліцензії' }).click()
  await expect(page).toHaveURL(/#\/sources/)
  const skyHeading = page.getByRole('heading', { name: 'Знімки неба' })
  await expect(skyHeading).toBeVisible()
  const sky = skyHeading.locator('xpath=..').getByRole('listitem')
  expect(await sky.count()).toBe(9)
  const tele = page.getByRole('heading', { name: 'Фото телескопів' }).locator('xpath=..').getByRole('listitem')
  expect(await tele.count()).toBe(19)
  await expect(page.getByRole('link', { name: 'astronomy-engine' })).toBeVisible()
})
