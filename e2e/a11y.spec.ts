import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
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
