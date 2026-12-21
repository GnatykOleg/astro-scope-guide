import { expect, test } from '@playwright/test'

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
