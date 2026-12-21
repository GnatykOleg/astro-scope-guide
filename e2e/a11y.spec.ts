import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './fixtures'
import { answerQuiz } from './helpers'

const scan = async (page: import('@playwright/test').Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  const report = violations.map((v) => `${v.impact} ${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`)
  expect(report, report.join('\n')).toEqual([])
}

test('accessibility: home', async ({ page }) => {
  await page.goto('/#/')
  await scan(page)
})

test('accessibility: quiz', async ({ page }) => {
  await page.goto('/#/recommender')
  await scan(page)
})

test('accessibility: recommendation results', async ({ page }) => {
  await answerQuiz(page)
  await scan(page)
})

test('accessibility: simulator', async ({ page }) => {
  await page.goto('/#/simulator')
  await expect(page.locator('canvas')).toBeVisible()
  await scan(page)
})

test('accessibility: tonight', async ({ page }) => {
  await page.goto('/#/tonight')
  await expect(page.getByRole('heading', { name: 'Що видно сьогодні', level: 2 })).toBeVisible()
  await scan(page)
})

test('accessibility: learn sections', async ({ page }) => {
  await page.goto('/#/learn')
  for (const name of ['З чого почати', 'Перша ніч', 'Юстування', 'Словник']) {
    await page.getByRole('button', { name, exact: true }).click()
    await scan(page)
  }
})

test('accessibility: sources page and footer', async ({ page }) => {
  await page.goto('/#/sources')
  await expect(page.getByRole('heading', { name: 'Джерела й ліцензії', level: 2 })).toBeVisible()
  await scan(page)
})

test('accessibility: methodology page', async ({ page }) => {
  await page.goto('/#/method')
  await expect(page.getByRole('heading', { name: 'Методика й точність', level: 2 })).toBeVisible()
  await scan(page)
})

test('accessibility: tonight with cloud forecast', async ({ page }) => {
  await page.goto('/#/tonight')
  await expect(page.getByTestId('cloud-result')).toBeVisible()
  await scan(page)
})

test('accessibility: glossary with categories and index', async ({ page }) => {
  await page.goto('/#/learn')
  await page.getByRole('button', { name: 'Словник', exact: true }).click()
  await page.getByRole('button', { name: 'Небо й умови', exact: true }).click()
  await scan(page)
})

test('accessibility: useful resources', async ({ page }) => {
  await page.goto('/#/learn')
  await page.getByRole('button', { name: 'Корисні ресурси', exact: true }).click()
  await scan(page)
})
