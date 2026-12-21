import { expect, test } from '@playwright/test'
import { tab } from './helpers'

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
