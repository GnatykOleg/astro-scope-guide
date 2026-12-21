import { msg } from '../i18n/translate'

/**
 * Approximate kit prices in USD; the single place to update.
 * Prices depend on brand, bundle, exchange rate and shop, so the UI always shows
 * them together with PRICES_AS_OF. When you change the numbers, change the year too.
 */
export const PRICES_AS_OF = msg('2026 рік')

export const PRICES: Record<string, { from: number; to: number }> = {
  'refractor-70-700': { from: 70, to: 120 },
  'newton-130-650': { from: 170, to: 300 },
  'mak-102-1300': { from: 300, to: 500 },
  'dobson-200-1200': { from: 350, to: 550 },
  'dobson-250-1200': { from: 600, to: 900 },
  'newton-150-750': { from: 220, to: 380 },
  'dobson-150-750': { from: 200, to: 330 },
  'mak-127-1500': { from: 450, to: 700 },
  'refractor-ed-80-600': { from: 500, to: 900 },
}
