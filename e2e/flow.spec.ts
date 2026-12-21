import { expect, test, type Page } from './fixtures'
import { numberField } from './helpers'

const NELM = [7.6, 7.3, 6.8, 6.3, 5.8, 5.3, 4.8, 4.3, 4.0]
const BORTLE = { 0: 8, 1: 6, 2: 3 } as const

const stat = (page: Page, label: string) => page.locator('#panel-simulator').getByText(label, { exact: true }).locator('xpath=ancestor::div[1]')

/** Answers the quiz by option position, so the test does not depend on the wording. */
async function answerByIndex(page: Page, [loc, target, ease]: [number, number, number]) {
  await page.goto('/#/recommender')
  for (const i of [loc, target, ease]) await page.locator('#panel-recommender section .grid > button').nth(i).click()
  await expect(page.getByRole('heading', { name: /Рекомендован/ })).toBeVisible()
}

interface Card {
  name: string
  aperture: number
  focal: number
  limit: string
}

async function readCard(page: Page, index: number): Promise<Card> {
  const card = page.locator('article').nth(index)
  const text = (await card.textContent()) ?? ''
  return {
    name: ((await card.getByRole('heading', { level: 3 }).textContent()) ?? '').trim(),
    aperture: Number(/Апертура (\d+) мм/.exec(text)![1]),
    focal: Number(/Фокус (\d+) мм/.exec(text)![1]),
    limit: /≈ (\d+\.\d) m/.exec(text)![1],
  }
}

/** Everything the simulator must show right after a preset from the quiz is applied. */
async function expectSimulator(page: Page, card: Card, bortle: number) {
  await expect(page.locator('#panel-simulator')).toBeVisible()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(numberField(page, 'Апертура телескопа')).toHaveValue(String(card.aperture))
  await expect(numberField(page, 'Фокус телескопа')).toHaveValue(String(card.focal))
  await expect(numberField(page, 'Шкала Бортла')).toHaveValue(String(bortle))

  const url = new URL(page.url().replace('#', ''), 'http://x')
  const params = new URLSearchParams(url.search)
  expect(params.get('ap')).toBe(String(card.aperture))
  expect(params.get('fl')).toBe(String(card.focal))
  expect(params.get('b')).toBe(String(bortle))

  const eyepiece = 25
  const mag = card.focal / eyepiece
  await expect(stat(page, 'Світлосила')).toContainText(`f/${(card.focal / card.aperture).toFixed(1)}`)
  await expect(stat(page, 'Збільшення')).toContainText(`${mag.toFixed(0)}×`)
  await expect(stat(page, 'Справжнє поле')).toContainText(`${(52 / mag).toFixed(2)}°`)
  await expect(stat(page, 'Вихідна зіниця')).toContainText(`${(card.aperture / mag).toFixed(1)} мм`)
  await expect(stat(page, 'Гранична величина')).toContainText(`${card.limit} m`)
  await expect(stat(page, 'Межа Доуза')).toContainText(`${(116 / card.aperture).toFixed(2)}″`)
  await expect(stat(page, 'Макс. корисне')).toContainText(`${card.aperture * 2}×`)
}

// every combination of the three questions: the first pick must reach the simulator intact
for (const loc of [0, 1, 2]) {
  for (const target of [0, 1, 2]) {
    for (const ease of [0, 1]) {
      test(`quiz ${loc}-${target}-${ease}: best pick opens in the simulator with matching numbers`, async ({ page }) => {
        await answerByIndex(page, [loc, target, ease])
        const cards = page.locator('article')
        const count = await cards.count()
        expect(count).toBeGreaterThanOrEqual(1)
        await expect(cards.first()).toContainText('Найкраще підходить вам')

        const card = await readCard(page, 0)
        // the limiting magnitude on the card follows the same formula as the simulator
        const bortle = BORTLE[loc as 0 | 1 | 2]
        expect(Number(card.limit)).toBeCloseTo(NELM[bortle - 1] + 5 * Math.log10(card.aperture / 7), 1)

        await cards.first().getByRole('button', { name: 'Перевірити в симуляторі' }).click()
        await expect(page).toHaveURL(/#\/simulator\?/)
        await expectSimulator(page, card, bortle)

        const banner = page.getByText('Параметри застосовано з підбору').locator('xpath=..')
        await expect(banner).toContainText(card.name)

        await page.getByRole('button', { name: 'Назад до результатів підбору' }).click()
        await expect(page).toHaveURL(/#\/recommender/)
        await expect(page.getByRole('heading', { name: /Рекомендован/ })).toBeVisible()
        await expect(page.locator('article')).toHaveCount(count)
        await expect(page.getByText('Параметри застосовано з підбору')).toHaveCount(0)
      })
    }
  }
}

test('every card of one result set applies its own telescope, one after another', async ({ page }) => {
  await answerByIndex(page, [1, 2, 0])
  const count = await page.locator('article').count()
  expect(count).toBeGreaterThanOrEqual(2)
  for (let i = 0; i < count; i++) {
    const card = await readCard(page, i)
    await page.locator('article').nth(i).getByRole('button', { name: 'Перевірити в симуляторі' }).click()
    await expectSimulator(page, card, 6)
    await expect(page.getByText('Параметри застосовано з підбору').locator('xpath=..')).toContainText(card.name)
    await page.getByRole('button', { name: 'Назад до результатів підбору' }).click()
    await expect(page.locator('article')).toHaveCount(count)
  }
})

test('after applying a telescope, eyepiece, Barlow, field type and Bortle drive the numbers', async ({ page }) => {
  await answerByIndex(page, [1, 2, 0])
  const card = await readCard(page, 0)
  await page.locator('article').first().getByRole('button', { name: 'Перевірити в симуляторі' }).click()
  await expectSimulator(page, card, 6)

  const set = async (name: string, value: string) => {
    const f = numberField(page, name)
    await f.fill(value)
    await f.press('Enter')
  }

  await set('Фокус окуляра', '10')
  await page.getByRole('button', { name: '2×', exact: true }).click()
  await page.getByLabel('Тип окуляра').selectOption('68')
  await set('Шкала Бортла', '3')

  const mag = (card.focal * 2) / 10
  await expect(stat(page, 'Збільшення')).toContainText(`${mag.toFixed(0)}×`)
  await expect(stat(page, 'Світлосила')).toContainText(`f/${((card.focal * 2) / card.aperture).toFixed(1)}`)
  await expect(stat(page, 'Справжнє поле')).toContainText(`${(68 / mag).toFixed(2)}°`)
  await expect(stat(page, 'Вихідна зіниця')).toContainText(`${(card.aperture / mag).toFixed(1)} мм`)
  await expect(stat(page, 'Гранична величина')).toContainText(`${(NELM[2] + 5 * Math.log10(card.aperture / 7)).toFixed(1)} m`)
  await expect(page).toHaveURL(/ep=10/)
  await expect(page).toHaveURL(/bl=2/)
  await expect(page).toHaveURL(/af=68/)
  await expect(page).toHaveURL(/b=3/)

  // changing a telescope parameter by hand keeps the banner (the user may still go back)
  await set('Апертура телескопа', String(card.aperture + 10))
  await expect(stat(page, 'Макс. корисне')).toContainText(`${(card.aperture + 10) * 2}×`)
})

test('the shared simulator link restores a quiz result in a fresh browser', async ({ page, browser }) => {
  await answerByIndex(page, [2, 1, 1])
  const card = await readCard(page, 0)
  await page.locator('article').first().getByRole('button', { name: 'Перевірити в симуляторі' }).click()
  await expectSimulator(page, card, 3)
  const link = page.url()

  const other = await browser.newContext()
  const fresh = await other.newPage()
  await fresh.route('https://api.open-meteo.com/**', (r) => r.abort())
  await fresh.goto(link)
  await expectSimulator(fresh, card, 3)
  // a shared link is not a quiz result, so there is no way back to results
  await expect(fresh.getByText('Параметри застосовано з підбору')).toHaveCount(0)
  await other.close()
})

test('a telescope applied from the quiz is kept when switching tabs and back', async ({ page }) => {
  await answerByIndex(page, [0, 0, 0])
  const card = await readCard(page, 0)
  await page.locator('article').first().getByRole('button', { name: 'Перевірити в симуляторі' }).click()
  await expectSimulator(page, card, 8)
  await page.getByRole('tab', { name: 'Довідник' }).click()
  await page.getByRole('tab', { name: 'Симулятор окуляра' }).click()
  await expectSimulator(page, card, 8)
})

test('opening the simulator from the tab bar (not from results) shows no banner', async ({ page }) => {
  await answerByIndex(page, [1, 1, 1])
  await page.getByRole('tab', { name: 'Симулятор окуляра' }).click()
  await expect(page.getByText('Параметри застосовано з підбору')).toHaveCount(0)
})
