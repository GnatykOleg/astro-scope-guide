import { test } from './fixtures'
import { answerQuiz, trackErrors } from './helpers'

for (const route of ['/#/', '/#/recommender', '/#/simulator', '/#/tonight', '/#/learn', '/#/sources', '/#/method']) {
  test(`no console errors or failed requests: ${route}`, async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    errors.expectNone()
  })
}

test('recommendation results load all photos without errors', async ({ page }) => {
  const errors = trackErrors(page)
  await answerQuiz(page)
  await page.waitForLoadState('networkidle')
  errors.expectNone()
})
