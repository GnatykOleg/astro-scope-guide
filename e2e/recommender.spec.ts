import { expect, test } from '@playwright/test'
import { answerQuiz } from './helpers'

test('quiz: 3 questions, Back returns to the previous one', async ({ page }) => {
  await page.goto('/#/recommender')
  await expect(page.getByText('Питання 1 з 3')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Назад' })).toHaveCount(0)
  await page.getByRole('button', { name: /Приватний двір/ }).click()
  await expect(page.getByText('Питання 2 з 3')).toBeVisible()
  await page.getByRole('button', { name: 'Назад' }).click()
  await expect(page.getByText('Питання 1 з 3')).toBeVisible()
})

test('no mentions of budget or hryvnia in the recommender', async ({ page }) => {
  await page.goto('/#/recommender')
  await expect(page.locator('#panel-recommender')).not.toContainText(/бюджет|₴/i)
  await answerQuiz(page)
  await expect(page.locator('#panel-recommender')).not.toContainText(/бюджет|₴/i)
})

test('cards: 1-2 telescopes, USD price with year, photo loaded with credit', async ({ page }) => {
  await answerQuiz(page)
  const cards = page.locator('article')
  const n = await cards.count()
  expect(n).toBeGreaterThanOrEqual(1)
  expect(n).toBeLessThanOrEqual(2)
  for (let i = 0; i < n; i++) {
    const card = cards.nth(i)
    await expect(card).toContainText(/Орієнтовна ціна: ≈ \$\d+/)
    await expect(card).toContainText('2026')
    const img = card.locator('figure img')
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
    await expect(card.locator('figcaption a').first()).toHaveAttribute('href', /commons\.wikimedia\.org/)
    await expect(card.getByRole('link', { name: 'Шукати в магазинах' })).toHaveAttribute('href', /google\.com\/search/)
  }
})

test('Change answers returns to the last question and keeps the answers', async ({ page }) => {
  await answerQuiz(page)
  await page.getByRole('button', { name: 'Змінити відповіді' }).click()
  await expect(page.getByText('Питання 3 з 3')).toBeVisible()
  await page.getByRole('button', { name: /Готовий налаштовувати/ }).click()
  await expect(page.getByRole('heading', { name: /Рекомендован/ })).toBeVisible()
})

test('Start over resets the quiz', async ({ page }) => {
  await answerQuiz(page)
  await page.getByRole('button', { name: 'Почати спочатку' }).click()
  await expect(page.getByText('Питання 1 з 3')).toBeVisible()
})

test('Test in simulator applies the parameters; the banner returns to the results', async ({ page }) => {
  await answerQuiz(page)
  const card = page.locator('article').first()
  const name = (await card.locator('h3').textContent())!.trim()
  const aperture = /Апертура (\d+) мм/.exec((await card.textContent())!)![1]
  const focal = /Фокус (\d+) мм/.exec((await card.textContent())!)![1]
  await card.getByRole('button', { name: 'Перевірити в симуляторі' }).click()

  await expect(page).toHaveURL(/#\/simulator(\?.*)?$/)
  const banner = page.getByText('Параметри застосовано з підбору')
  await expect(banner).toBeVisible()
  await expect(page.locator('#panel-simulator').getByText(name, { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Апертура телескопа' })).toHaveValue(aperture)
  await expect(page.getByRole('textbox', { name: 'Фокус телескопа' })).toHaveValue(focal)

  await page.getByRole('button', { name: 'Назад до результатів підбору' }).click()
  await expect(page.getByRole('heading', { name: /Рекомендован/ })).toBeVisible()
  await expect(page.locator('article').first()).toBeVisible()
  // returning to the simulator by hand shows no banner
  await page.getByRole('tab', { name: 'Симулятор окуляра' }).click()
  await expect(banner).toHaveCount(0)
})
