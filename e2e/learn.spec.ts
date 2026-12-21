import { expect, test } from './fixtures'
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

test('collimation guide lists three text steps and no generated diagrams', async ({ page }) => {
  await section(page, 'Юстування').click()
  await expect(page.getByRole('img')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 3, name: /^[123]\. / })).toHaveCount(3)
  await expect(page.getByText('Ніколи не торкайтеся поверхні дзеркала')).toBeVisible()
})

test('glossary lists many terms and filters by search', async ({ page }) => {
  await section(page, 'Словник').click()
  const all = await page.getByRole('term').count()
  expect(all).toBeGreaterThanOrEqual(60)
  await page.getByLabel('Пошук за терміном').fill('Бортла')
  await expect(page.getByRole('term').filter({ hasText: 'Шкала Бортла' })).toHaveCount(1)
  expect(await page.getByRole('term').count()).toBeLessThan(all)
  await page.getByLabel('Пошук за терміном').fill('qwertyuiop')
  await expect(page.getByText('Нічого не знайдено.')).toBeVisible()
})

test('glossary categories narrow the list and combine with search', async ({ page }) => {
  await section(page, 'Словник').click()
  const all = await page.getByRole('term').count()
  const categories = page.getByRole('group', { name: 'Категорії термінів' })
  await categories.getByRole('button', { name: 'Телескопи', exact: true }).click()
  await expect(categories.getByRole('button', { name: 'Телескопи', exact: true })).toHaveAttribute('aria-pressed', 'true')
  const telescopes = await page.getByRole('term').count()
  expect(telescopes).toBeGreaterThan(3)
  expect(telescopes).toBeLessThan(all)
  await expect(page.getByRole('term').filter({ hasText: 'Рефрактор' })).toHaveCount(1)
  await expect(page.getByRole('term').filter({ hasText: 'Шкала Бортла' })).toHaveCount(0)
  await page.getByLabel('Пошук за терміном').fill('Добсон')
  await expect(page.getByRole('term').filter({ hasText: 'Добсон' })).toHaveCount(1)
  await categories.getByRole('button', { name: 'Усі', exact: true }).click()
  await page.getByLabel('Пошук за терміном').fill('')
  expect(await page.getByRole('term').count()).toBe(all)
})

test('glossary alphabetical index only offers letters that have terms', async ({ page }) => {
  await section(page, 'Словник').click()
  const index = page.getByRole('navigation', { name: 'Алфавітний покажчик' })
  const letters = await index.getByRole('button').allTextContents()
  expect(letters.length).toBeGreaterThan(8)
  expect(new Set(letters).size).toBe(letters.length)
  await page.getByLabel('Пошук за терміном').fill('Бортла')
  const narrowed = await index.getByRole('button').allTextContents()
  expect(narrowed.length).toBeLessThan(letters.length)
  // each letter button leads to a heading-less section labelled with the same letter
  await index.getByRole('button').first().click()
  await expect(page.getByRole('region', { name: narrowed[0] })).toBeVisible()
})

test('useful resources link to weather and light pollution tools', async ({ page }) => {
  await section(page, 'Корисні ресурси').click()
  for (const name of ['Windy', 'Light Pollution Map', 'Clear Outside', 'Stellarium Web', 'Heavens-Above']) {
    const link = page.getByRole('link', { name })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', /noopener/)
    await expect(link).toHaveAttribute('href', /^https:\/\//)
  }
})

test('glossary distinguishes achromat from apochromat and covers safety basics', async ({ page }) => {
  await section(page, 'Словник').click()
  for (const term of ['Ахромат', 'Апохромат (ED)', 'Сонячний фільтр', 'Термостабілізація', 'Фокусер', 'Роса', 'Екліптика', 'Бінокль']) {
    await expect(page.getByRole('term').filter({ hasText: term })).toHaveCount(1)
  }
})
