import { describe, expect, it } from 'vitest'
import { CITIES } from '../data/cities'
import { tonightReport } from './tonight'

const kyiv = { lat: 50.45, lon: 30.52 }
const find = (r: ReturnType<typeof tonightReport>, id: string) => r.entries.find((e) => e.id === id)

describe('tonightReport', () => {
  it('shows Orion in winter and hides it in summer', () => {
    const winter = tonightReport('2026-12-21', kyiv.lat, kyiv.lon)
    const summer = tonightReport('2026-06-21', kyiv.lat, kyiv.lon)
    expect(find(winter, 'm42')?.verdict).toBe('good')
    expect(find(summer, 'm42')?.verdict).not.toBe('good')
  })

  it('shows Hercules and the Ring Nebula in summer', () => {
    const summer = tonightReport('2026-06-21', kyiv.lat, kyiv.lon)
    expect(find(summer, 'm13')?.verdict).toBe('good')
    expect(find(summer, 'm57')?.verdict).toBe('good')
  })

  it('reports a sane Moon phase and sorts visible objects first', () => {
    const r = tonightReport('2026-12-21', kyiv.lat, kyiv.lon)
    expect(r.moonAge).toBeGreaterThanOrEqual(0)
    expect(r.moonAge).toBeLessThanOrEqual(29.6)
    expect(r.moonIllumination).toBeGreaterThanOrEqual(0)
    expect(r.moonIllumination).toBeLessThanOrEqual(1)
    const rank = { good: 0, low: 1, never: 2 }
    const ranks = r.entries.map((e) => rank[e.verdict])
    expect(ranks).toEqual([...ranks].sort())
  })

  it('has no true night in Kyiv around the June solstice', () => {
    expect(tonightReport('2026-06-21', kyiv.lat, kyiv.lon).fullDark).toBe(false)
    expect(tonightReport('2026-12-21', kyiv.lat, kyiv.lon).fullDark).toBe(true)
  })
})

describe('cities', () => {
  it('have unique names and valid Bortle classes', () => {
    expect(new Set(CITIES.map((c) => c.name)).size).toBe(CITIES.length)
    for (const c of CITIES) {
      expect(c.bortle).toBeGreaterThanOrEqual(1)
      expect(c.bortle).toBeLessThanOrEqual(9)
    }
  })
})
