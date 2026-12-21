import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  dawesLimit,
  effectiveLimit,
  moonPhaseName,
  exitPupil,
  focalRatio,
  limitingMagnitude,
  magnification,
  maxUsefulMagnification,
  trueFov,
} from './optics'

const scope = { ...DEFAULT_SETTINGS, aperture: 130, focalLength: 650, eyepiece: 25 }

describe('optics', () => {
  it('computes magnification as focal length over eyepiece', () => {
    expect(magnification(scope)).toBe(26)
  })

  it('computes the focal ratio', () => {
    expect(focalRatio(scope)).toBe(5)
  })

  it('computes the exit pupil as aperture over magnification', () => {
    expect(exitPupil(scope)).toBeCloseTo(5, 5)
  })

  it('computes the true field from the apparent field', () => {
    expect(trueFov(scope)).toBeCloseTo(2, 5)
  })

  it('caps useful magnification at twice the aperture', () => {
    expect(maxUsefulMagnification(130)).toBe(260)
  })

  it('goes deeper with a bigger aperture and a darker sky', () => {
    expect(limitingMagnitude(200, 5)).toBeGreaterThan(limitingMagnitude(100, 5))
    expect(limitingMagnitude(130, 2)).toBeGreaterThan(limitingMagnitude(130, 8))
  })

  it('adds about 2 magnitudes when the aperture grows 2.5 times', () => {
    const gain = limitingMagnitude(175, 4) - limitingMagnitude(70, 4)
    expect(gain).toBeCloseTo(5 * Math.log10(2.5), 5)
  })

  it('applies the Barlow lens to magnification, focal ratio and field', () => {
    const barlowed = { ...scope, barlow: 2 }
    expect(magnification(barlowed)).toBe(52)
    expect(focalRatio(barlowed)).toBe(10)
    expect(trueFov(barlowed)).toBeCloseTo(1, 5)
  })

  it('uses the eyepiece apparent field for the true field', () => {
    expect(trueFov({ ...scope, afov: 82 })).toBeCloseTo(82 / 26, 5)
  })

  it('computes the Dawes limit', () => {
    expect(dawesLimit(116)).toBe(1)
  })

  it('lowers the limiting magnitude for an unadapted eye', () => {
    const adapted = effectiveLimit({ ...scope, darkAdapted: true })
    expect(adapted - effectiveLimit({ ...scope, darkAdapted: false })).toBeCloseTo(1.2, 5)
  })

  it('names the Moon phases', () => {
    expect(moonPhaseName(0)).toBe('Новий місяць')
    expect(moonPhaseName(15)).toBe('Повня')
    expect(moonPhaseName(7)).toBe('Перша чверть')
  })
})
