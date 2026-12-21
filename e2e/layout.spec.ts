import { expect, test } from './fixtures'

for (const route of ['/#/', '/#/recommender', '/#/simulator', '/#/tonight', '/#/learn']) {
  test(`no horizontal overflow: ${route}`, async ({ page }) => {
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test('simulator: the eyepiece view is reachable without scrolling past the controls', async ({ page, isMobile }) => {
  await page.goto('/#/simulator')
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  if (!isMobile) return
  const box = await canvas.boundingBox()
  expect(box?.y ?? 9999).toBeLessThan(250)
  // stays in view while the controls are scrolled
  await page.getByRole('textbox', { name: /Бортл/ }).scrollIntoViewIfNeeded()
  await expect(canvas).toBeInViewport()
})

for (const lang of ['uk', 'en'] as const) {
  test(`simulator banner after the quiz is fully readable (${lang})`, async ({ page, isMobile }) => {
    if (lang === 'en') await page.addInitScript(() => localStorage.setItem('asg.lang.v1', JSON.stringify('en')))
    await page.goto('/#/recommender')
    for (const i of [2, 0, 0]) await page.locator('#panel-recommender section .grid > button').nth(i).click()
    await page.locator('article').first().getByRole('button', { name: /Перевірити в симуляторі|Check in the simulator/ }).click()
    const banner = page.locator('#panel-simulator > div').first()
    await expect(banner).toBeVisible()
    const vp = page.viewportSize()!
    const box = (await banner.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 1)
    // the telescope name is not cut off
    const name = banner.locator('.font-medium').first()
    expect(await name.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
    const text = banner.locator('.text-indigo-300').first()
    // the caption is a single short line or two, not a narrow column
    expect((await text.boundingBox())!.width).toBeGreaterThan(120)
    if (isMobile) {
      // the button sits under the text and spans the banner
      const button = banner.getByRole('button')
      const b = (await button.boundingBox())!
      expect(b.y).toBeGreaterThan((await name.boundingBox())!.y)
      expect(b.width).toBeGreaterThan(box.width * 0.8)
    }
  })
}

test('the tonight page replaces the loading message with content on a fresh visit after another section', async ({ page }) => {
  await page.goto('/#/simulator')
  await expect(page.locator('canvas')).toBeVisible()
  // a hash change does not reload the page, so the lazy chunk is fetched now
  await page.goto('/#/tonight')
  await expect(page.getByRole('heading', { name: 'Що видно сьогодні', level: 2 })).toBeVisible()
  await expect(page.getByText('Завантаження…')).toHaveCount(0)
  await expect(page.getByRole('listitem').first()).toBeVisible()
})
