import { expect, test } from './fixtures'

test('footer shows the current year and credits link', async ({ page }) => {
  await page.goto('/#/')
  const footer = page.locator('footer')
  await expect(footer).toContainText(`© ${new Date().getFullYear()} astro-scope-guide`)
  await footer.getByRole('link', { name: 'Джерела й ліцензії' }).click()
  await expect(page).toHaveURL(/#\/sources/)
  await expect(page.getByRole('heading', { name: 'Джерела й ліцензії', level: 2 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Знімки неба' })).toBeVisible()
})

test('footer links to the repository and states that data stays local', async ({ page }) => {
  await page.goto('/#/learn')
  const footer = page.locator('footer')
  await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', /github\.com\/GnatykOleg\/astro-scope-guide/)
  await expect(footer).toContainText('лише в цьому браузері')
})

test('the simulator keeps its full-height layout without a footer', async ({ page }) => {
  await page.goto('/#/simulator')
  await expect(page.locator('footer')).toHaveCount(0)
})

test('scroll-to-top button appears after scrolling and returns to the top', async ({ page }) => {
  await page.goto('/#/learn')
  const button = page.getByRole('button', { name: 'Нагору' })
  await expect(button).toHaveCount(0)
  await page.getByRole('group', { name: 'Розділи довідника' }).getByRole('button', { name: 'Словник', exact: true }).click()
  const main = page.locator('main')
  await main.evaluate((el) => el.scrollTo({ top: 1200 }))
  await expect(button).toBeVisible()
  await button.click()
  await expect.poll(() => main.evaluate((el) => el.scrollTop)).toBe(0)
  await expect(button).toHaveCount(0)
})

test('switching sections scrolls back to the top', async ({ page }) => {
  await page.goto('/#/learn')
  await page.getByRole('group', { name: 'Розділи довідника' }).getByRole('button', { name: 'Словник', exact: true }).click()
  const main = page.locator('main')
  await main.evaluate((el) => el.scrollTo({ top: 1200 }))
  await page.getByRole('tab', { name: 'Підбір телескопа' }).click()
  await expect.poll(() => main.evaluate((el) => el.scrollTop)).toBe(0)
})

test('night mode info tip explains why the interface turns red', async ({ page }) => {
  await page.goto('/#/')
  await page.getByRole('button', { name: /Що таке: Нічний режим/ }).focus()
  const tip = page.getByRole('tooltip')
  await expect(tip).toContainText('Червоне світло')
  await expect(tip).toContainText('адаптацію')
})
