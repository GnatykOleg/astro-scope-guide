import { expect, type Page } from '@playwright/test'

/** Collects console errors and page exceptions; assert at the end of a test. */
export function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`))
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`))
  page.on('response', (r) => r.status() >= 400 && errors.push(`http ${r.status()}: ${r.url()}`))
  return { expectNone: () => expect(errors, errors.join('\n')).toEqual([]) }
}

export const tab = (page: Page, name: string | RegExp) => page.getByRole('tablist', { name: 'Розділи' }).getByRole('tab', { name })

/** Answers the quiz: location, target, ease of use. */
export async function answerQuiz(
  page: Page,
  answers: [location: RegExp, target: RegExp, ease: RegExp] = [/Приватний двір/, /Універсальний/, /Дістав і дивись/],
) {
  await page.goto('/#/recommender')
  for (const a of answers) await page.getByRole('button', { name: a }).click()
  await expect(page.getByRole('heading', { name: /Рекомендован/ })).toBeVisible()
}

export const numberField = (page: Page, name: string) => page.getByRole('textbox', { name })
export const slider = (page: Page, name: string) => page.getByRole('slider', { name })
