import { expect, test } from './fixtures'

test('methodology page explains formulas, data sources and limits', async ({ page }) => {
  await page.goto('/#/method')
  await expect(page.getByRole('heading', { name: 'Методика й точність', level: 2 })).toBeVisible()
  for (const heading of ['Формули оптики', 'Симулятор окуляра', 'Що видно сьогодні', 'Підбір телескопа', 'Безпека']) {
    await expect(page.getByRole('heading', { name: heading, level: 3 })).toBeVisible()
  }
  await expect(page.getByText(/NELM \+ 5·log₁₀\(D\/7\)/)).toBeVisible()
  await expect(page.getByText(/Сонце нижче −12°/)).toBeVisible()
  await expect(page.getByText(/без партнерських програм/)).toBeVisible()
})

test('footer links to methodology and to a pre-filled-less issue form', async ({ page }) => {
  await page.goto('/#/')
  const nav = page.getByRole('navigation', { name: 'Нижнє меню' })
  await nav.getByRole('link', { name: 'Методика й точність' }).click()
  await expect(page).toHaveURL(/#\/method/)
  const report = page.locator('footer').getByRole('link', { name: 'Знайшли помилку?' })
  await expect(report).toHaveAttribute('href', /github\.com\/GnatykOleg\/astro-scope-guide\/issues\/new$/)
  await expect(report).toHaveAttribute('rel', /noopener/)
})

test('the solar safety warning is on every page with a footer and in the results', async ({ page }) => {
  for (const route of ['/#/', '/#/tonight', '/#/learn', '/#/method']) {
    await page.goto(route)
    await expect(page.locator('footer')).toContainText('Ніколи не дивіться на Сонце')
  }
  await page.goto('/#/recommender')
  for (const i of [1, 1, 0]) await page.locator('#panel-recommender section .grid > button').nth(i).click()
  await expect(page.getByText(/Безпека: ніколи не дивіться на Сонце/)).toBeVisible()
})

test('recommendations are labelled as guidance and link to the methodology', async ({ page }) => {
  await page.goto('/#/recommender')
  for (const i of [1, 1, 0]) await page.locator('#panel-recommender section .grid > button').nth(i).click()
  await expect(page.getByText(/орієнтир для початківця за спрощеною моделлю/)).toBeVisible()
  await page.getByRole('link', { name: 'Як працює підбір' }).click()
  await expect(page).toHaveURL(/#\/method/)
})

test('telescope photos say they illustrate the design, ratings are called subjective', async ({ page }) => {
  await page.goto('/#/recommender')
  for (const i of [1, 1, 0]) await page.locator('#panel-recommender section .grid > button').nth(i).click()
  await expect(page.locator('article').first()).toContainText('ілюструє тип конструкції')
  await expect(page.getByText(/суб’єктивна експертна оцінка/)).toBeVisible()
})

test('tonight page states what counts as night', async ({ page }) => {
  await page.goto('/#/tonight')
  await expect(page.getByText(/Сонце нижче −12°/)).toBeVisible()
})

test('no unqualified superlatives or guarantees in the catalogue and cards', async ({ page }) => {
  await page.goto('/#/recommender')
  for (const i of [1, 2, 0]) await page.locator('#panel-recommender section .grid > button').nth(i).click()
  const text = await page.locator('#panel-recommender').innerText()
  expect(text).not.toMatch(/гарантує|гарантовано|100%/i)
  expect(text).not.toMatch(/(^|[^а-я])Не потребує юстування/)
})
