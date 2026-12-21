import { expect, test } from '@playwright/test'
import { tab } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.goto('/#/learn')
  await expect(page.getByRole('heading', { name: 'Довідник', level: 2 })).toBeVisible()
})

const section = (page: import('@playwright/test').Page, name: string) =>
  page.getByRole('group', { name: 'Розділи довідника' }).getByRole('button', { name, exact: true })

test('tab and home card lead to the reference', async ({ page }) => {
  await expect(tab(page, 'Довідник')).toHaveAttribute('aria-selected', 'true')
  await page.goto('/')
  await page.getByRole('button', { name: /Відкрити довідник/ }).click()
  await expect(page.locator('#panel-learn')).toBeVisible()
})

test('start guide links to the other sections', async ({ page }) => {
  await page.getByRole('button', { name: /Підбір телескопа/ }).last().click()
  await expect(page).toHaveURL(/#\/recommender/)
})

test('checklist ticks are counted and survive a reload', async ({ page }) => {
  await section(page, 'Перша ніч').click()
  await expect(page.getByRole('status')).toContainText('Виконано: 0 з 12')
  await page.getByLabel(/Винести телескоп надвір/).check()
  await page.getByLabel(/червоним світлом/).check()
  await expect(page.getByRole('status')).toContainText('Виконано: 2 з 12')
  await page.reload()
  await section(page, 'Перша ніч').click()
  await expect(page.getByRole('status')).toContainText('Виконано: 2 з 12')
  await page.getByRole('button', { name: 'Скинути' }).click()
  await expect(page.getByRole('status')).toContainText('Виконано: 0 з 12')
})

test('collimation guide shows three schematic steps', async ({ page }) => {
  await section(page, 'Юстування').click()
  await expect(page.getByRole('img', { name: /Схема:/ })).toHaveCount(3)
  await expect(page.getByText('Ніколи не торкайтеся поверхні дзеркала')).toBeVisible()
})

test('glossary lists all terms and filters by search', async ({ page }) => {
  await section(page, 'Словник').click()
  const all = await page.getByRole('term').count()
  expect(all).toBeGreaterThanOrEqual(15)
  await page.getByLabel('Пошук за терміном').fill('Бортла')
  await expect(page.getByRole('term').filter({ hasText: 'Шкала Бортла' })).toHaveCount(1)
  expect(await page.getByRole('term').count()).toBeLessThan(all)
  await page.getByLabel('Пошук за терміном').fill('qwertyuiop')
  await expect(page.getByText('Нічого не знайдено.')).toBeVisible()
})
