import { expect, test } from './fixtures'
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
  await expect(page.locator('#panel-recommender')).not.toContainText(/ваш бюджет|₴|грн/i)
  await answerQuiz(page)
  await expect(page.locator('#panel-recommender')).not.toContainText(/ваш бюджет|₴|грн/i)
})

test('cards: 1-3 telescopes, USD price with year, photo loaded with credit', async ({ page }) => {
  await answerQuiz(page)
  const cards = page.locator('article')
  const n = await cards.count()
  expect(n).toBeGreaterThanOrEqual(1)
  expect(n).toBeLessThanOrEqual(3)
  for (let i = 0; i < n; i++) {
    const card = cards.nth(i)
    await expect(card).toContainText(/Орієнтовна ціна: ≈ \$\d+/)
    await expect(card).toContainText('2026')
    const img = card.locator('figure > img')
    // lazy images load only when scrolled near
    await img.scrollIntoViewIfNeeded()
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

test.describe('catalog extras', () => {
  test('photo gallery switches photos and updates the credit', async ({ page }) => {
    await answerQuiz(page, [/Виїзди за місто/, /Галактики/, /Готовий налаштовувати/])
    const card = page.getByRole('article').first()
    const thumbs = card.getByRole('group', { name: 'Інші фото цього типу' }).getByRole('button')
    await expect(thumbs.nth(0)).toHaveAttribute('aria-pressed', 'true')
    const credit = card.locator('figcaption')
    const before = await credit.textContent()
    await thumbs.nth(1).click()
    await expect(thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true')
    await expect(credit).not.toHaveText(before ?? '')
    await expect(card.getByRole('img', { name: /Добсон/ }).first()).toBeVisible()
  })

  test('card shows weight and what to buy extra', async ({ page }) => {
    await answerQuiz(page)
    const card = page.getByRole('article').first()
    await expect(card.getByText(/Вага з монтуванням/)).toBeVisible()
    await expect(card.getByRole('heading', { name: 'Що докупити додатково' })).toBeVisible()
  })

  test('explains why other telescopes were not recommended', async ({ page }) => {
    await answerQuiz(page, [/Міський балкон/, /Універсальний/, /Дістав і дивись/])
    await page.getByText('Чому не інші телескопи з каталогу').click()
    await expect(page.getByText(/Громіздкий для балкона/).first()).toBeVisible()
  })

  test('compare table follows the selected telescopes', async ({ page }) => {
    await answerQuiz(page)
    const table = page.getByRole('table', { name: /Порівняння/ })
    await page.getByLabel('Телескоп 1').selectOption('dobson-250-1200')
    await page.getByLabel('Телескоп 2').selectOption('refractor-70-700')
    await expect(table.getByRole('columnheader', { name: 'Добсон 250/1200' })).toBeVisible()
    await expect(table.getByRole('row', { name: /Апертура/ })).toContainText('250 мм')
    await expect(table.getByRole('row', { name: /Апертура/ })).toContainText('70 мм')
  })
})

test('result cards warn that the simulator is approximate', async ({ page }) => {
  await answerQuiz(page)
  const cards = page.locator('article')
  for (let i = 0; i < (await cards.count()); i++) await expect(cards.nth(i)).toContainText('орієнтовну картинку')
})

test('gallery thumbnails are small files, the main photo is the full image', async ({ page }) => {
  await answerQuiz(page)
  const gallery = page.locator('article').first().getByRole('group', { name: 'Інші фото цього типу' })
  const thumbs = gallery.locator('img')
  const n = await thumbs.count()
  expect(n).toBeGreaterThan(1)
  for (let i = 0; i < n; i++) {
    await thumbs.nth(i).scrollIntoViewIfNeeded()
    await expect(thumbs.nth(i)).toHaveJSProperty('complete', true)
    expect(await thumbs.nth(i).getAttribute('src')).toContain('/telescopes/thumbs/')
    expect(await thumbs.nth(i).evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeLessThanOrEqual(96)
  }
  const main = page.locator('article').first().locator('figure > img').first()
  expect(await main.getAttribute('src')).not.toContain('/thumbs/')
  expect(await main.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(300)
})
