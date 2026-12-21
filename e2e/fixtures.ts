import { test as base, expect } from '@playwright/test'

/** Hourly cloud cover for a few days around any date: 30% every hour. */
function fakeForecast(url: URL) {
  const start = Date.parse(`${url.searchParams.get('start_date')}T00:00:00Z`)
  const end = Date.parse(`${url.searchParams.get('end_date')}T23:00:00Z`)
  const time: string[] = []
  for (let t = start; t <= end; t += 3_600_000) time.push(new Date(t).toISOString().slice(0, 16))
  return { hourly: { time, cloud_cover: time.map(() => 30) } }
}

/** Same as the Playwright `test`, but the weather API is mocked so runs never hit the network. */
export const test = base.extend({
  page: async ({ page }, run) => {
    await page.route('https://api.open-meteo.com/**', (route) =>
      route.fulfill({ json: fakeForecast(new URL(route.request().url())), headers: { 'access-control-allow-origin': '*' } }),
    )
    await run(page)
  },
})

export { expect }
export type { Page } from '@playwright/test'
