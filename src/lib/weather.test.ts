import { describe, expect, it } from 'vitest'
import { averageCloud, cloudVerdict, inForecastRange } from './weather'

describe('weather helpers', () => {
  it('classifies cloud cover', () => {
    expect(cloudVerdict(0)).toBe('clear')
    expect(cloudVerdict(24)).toBe('clear')
    expect(cloudVerdict(25)).toBe('partly')
    expect(cloudVerdict(59)).toBe('partly')
    expect(cloudVerdict(60)).toBe('overcast')
    expect(cloudVerdict(100)).toBe('overcast')
  })

  it('averages only the hours of the night window', () => {
    const times = ['2026-12-21T16:00', '2026-12-21T17:00', '2026-12-21T18:00', '2026-12-21T19:00', '2026-12-21T20:00', '2026-12-21T21:00']
    const values = [100, 0, 20, 40, 0, 100]
    const avg = averageCloud(times, values, new Date('2026-12-21T18:00:00Z'), new Date('2026-12-21T19:00:00Z'))
    // window is widened by one hour on both sides: 17:00..20:00
    expect(avg).toBe((0 + 20 + 40 + 0) / 4)
  })

  it('skips missing values and returns null without data', () => {
    const from = new Date('2026-12-21T18:00:00Z')
    expect(averageCloud(['2026-12-21T18:00'], [null], from, from)).toBeNull()
    expect(averageCloud([], [], from, from)).toBeNull()
  })

  it('knows the supported date range', () => {
    const now = new Date(2026, 11, 21, 12)
    expect(inForecastRange('2026-12-21', now)).toBe(true)
    expect(inForecastRange('2026-12-30', now)).toBe(true)
    expect(inForecastRange('2027-01-30', now)).toBe(false)
    expect(inForecastRange('2025-01-01', now)).toBe(false)
  })
})
