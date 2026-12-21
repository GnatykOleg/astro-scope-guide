import { expect, test } from '@playwright/test'

// Baselines live next to this file. Regenerate after an intended rendering change:
//   npm run test:visual -- --update-snapshots
const SCENES: [name: string, query: string][] = [
  ['starfield-bortle2', 'o=starfield&ap=130&fl=650&ep=25&b=2'],
  ['moon-full', 'o=moon&ap=100&fl=600&ep=25&mp=15'],
  ['moon-crescent', 'o=moon&ap=100&fl=600&ep=25&mp=3'],
  ['jupiter-high-mag', 'o=jupiter&ap=200&fl=1500&ep=5'],
  ['m31-dark-sky', 'o=m31&ap=130&fl=650&ep=32&b=2'],
  ['m57-ring', 'o=m57&ap=200&fl=1500&ep=8&b=2'],
]

for (const [name, query] of SCENES) {
  test(`sky render: ${name}`, async ({ page }) => {
    await page.goto(`/#/simulator?${query}`)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('canvas')).toHaveScreenshot(`${name}.png`)
  })
}
