import { describe, expect, it } from 'vitest'
import { BORTLE_NELM, DEFAULT_SETTINGS, dawesLimit, exitPupil, limitingMagnitude, magnification, maxUsefulMagnification, trueFov } from './optics'
import { NIGHT_SUN_ALT, tonightReport } from './tonight'

// Reference values come from textbook formulas and from published almanac data,
// so a regression in the maths cannot hide behind tests that reuse the same code.
describe('optics against hand-computed references', () => {
  it('matches worked examples', () => {
    const s = { ...DEFAULT_SETTINGS, aperture: 200, focalLength: 1200, eyepiece: 25, barlow: 1, afov: 50 }
    expect(magnification(s)).toBe(48)
    expect(trueFov(s)).toBeCloseTo(1.0417, 3)
    expect(exitPupil(s)).toBeCloseTo(4.1667, 3)
    expect(dawesLimit(100)).toBeCloseTo(1.16, 10)
    expect(maxUsefulMagnification(150)).toBe(300)
    expect(magnification({ ...s, barlow: 2 })).toBe(96)
  })

  it('limiting magnitude of the naked eye (7 mm pupil) equals NELM', () => {
    for (let b = 1; b <= 9; b++) expect(limitingMagnitude(7, b)).toBeCloseTo(BORTLE_NELM[b - 1], 10)
  })

  it('a tenfold aperture adds exactly 5 magnitudes', () => {
    expect(limitingMagnitude(100, 5) - limitingMagnitude(10, 5)).toBeCloseTo(5, 10)
  })

  it('stays within published ranges for typical beginner setups', () => {
    // a 130 mm scope under suburban sky is commonly quoted at about 11-12 m
    const m = limitingMagnitude(130, 5)
    expect(m).toBeGreaterThan(10.5)
    expect(m).toBeLessThan(13)
  })
})

describe('ephemerides against almanac data', () => {
  const kyiv = { lat: 50.45, lon: 30.52 }

  it('shows a new Moon on 2024-01-11 and a full Moon on 2024-01-25 (almanac dates)', () => {
    const newMoon = tonightReport('2024-01-11', kyiv.lat, kyiv.lon)
    const fullMoon = tonightReport('2024-01-25', kyiv.lat, kyiv.lon)
    expect(newMoon.moonIllumination).toBeLessThan(0.03)
    expect(fullMoon.moonIllumination).toBeGreaterThan(0.97)
    expect(fullMoon.moonAge).toBeGreaterThan(13.5)
    expect(fullMoon.moonAge).toBeLessThan(16)
  })

  it('culmination altitude of M31 in Kyiv equals 90° − latitude + declination', () => {
    const r = tonightReport('2026-11-15', kyiv.lat, kyiv.lon)
    const m31 = r.entries.find((e) => e.id === 'm31')!
    expect(m31.maxAlt).toBeGreaterThan(80)
    expect(m31.maxAlt).toBeLessThan(81.3)
  })

  it('has a night window in winter and a shorter one in midsummer', () => {
    const winter = tonightReport('2026-12-21', kyiv.lat, kyiv.lon)
    const summer = tonightReport('2026-06-21', kyiv.lat, kyiv.lon)
    const hours = (r: typeof winter) => (r.nightEnd!.getTime() - r.nightStart!.getTime()) / 3_600_000
    expect(hours(winter)).toBeGreaterThan(12)
    expect(hours(summer)).toBeGreaterThan(2)
    expect(hours(summer)).toBeLessThan(hours(winter))
    // in midsummer Kyiv has no fully dark sky, as published twilight tables show
    expect(summer.fullDark).toBe(false)
    expect(winter.fullDark).toBe(true)
  })

  it('uses a night that begins after nautical twilight', () => {
    expect(NIGHT_SUN_ALT).toBeLessThanOrEqual(-12)
  })
})
