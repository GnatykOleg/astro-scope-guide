import { describe, expect, it } from 'vitest'
import { PRICES } from '../data/prices'
import { TELESCOPES, type Target } from '../data/telescopes'
import {
  BORTLE_NELM,
  DEFAULT_SETTINGS,
  LIMITS,
  dawesLimit,
  effectiveLimit,
  exitPupil,
  focalRatio,
  limitingMagnitude,
  magnification,
  maxUsefulMagnification,
  trueFov,
  type SimulatorSettings,
} from './optics'
import { recommend, type Answers, type EaseId, type LocationId } from './recommend'
import { decodeSettings, encodeSettings } from './settingsStorage'

const LOCATIONS: LocationId[] = ['balcony', 'yard', 'car']
const TARGETS: Target[] = ['moon', 'deep', 'universal']
const EASES: EaseId[] = ['easy', 'tinker']
const ALL = LOCATIONS.flatMap((location) => TARGETS.flatMap((target) => EASES.map((ease): Answers => ({ location, target, ease }))))
const BORTLE_BY_LOCATION: Record<LocationId, number> = { balcony: 8, yard: 6, car: 3 }

/** What the app does when the user presses «Перевірити в симуляторі». */
const apply = (rec: ReturnType<typeof recommend>[number]): SimulatorSettings => ({ ...DEFAULT_SETTINGS, ...rec.preset })

describe('quiz → telescope → simulator flow', () => {
  it('copies the telescope optics and the sky of the chosen place into the simulator', () => {
    for (const a of ALL) {
      for (const rec of recommend(a)) {
        const s = apply(rec)
        expect(s.aperture, JSON.stringify(a)).toBe(rec.telescope.aperture)
        expect(s.focalLength).toBe(rec.telescope.focalLength)
        expect(s.bortle).toBe(BORTLE_BY_LOCATION[a.location])
        // the eyepiece, field and Barlow are not part of a preset and must stay as they were
        expect(s.eyepiece).toBe(DEFAULT_SETTINGS.eyepiece)
        expect(s.afov).toBe(DEFAULT_SETTINGS.afov)
        expect(s.barlow).toBe(1)
      }
    }
  })

  it('keeps preset values inside the simulator limits so nothing gets clamped silently', () => {
    for (const t of TELESCOPES) {
      expect(t.aperture).toBeGreaterThanOrEqual(LIMITS.aperture.min)
      expect(t.aperture).toBeLessThanOrEqual(LIMITS.aperture.max)
      expect(t.focalLength).toBeGreaterThanOrEqual(LIMITS.focalLength.min)
      expect(t.focalLength).toBeLessThanOrEqual(LIMITS.focalLength.max)
    }
  })

  it('survives the URL round trip, so the shared link opens the same telescope', () => {
    for (const a of ALL) {
      for (const rec of recommend(a)) {
        const s = apply(rec)
        const back = decodeSettings(new URLSearchParams(encodeSettings(s)))
        expect(back).toEqual(s)
      }
    }
  })

  it('reports the limiting magnitude shown on the card exactly as the simulator computes it', () => {
    for (const a of ALL) {
      for (const rec of recommend(a)) {
        const s = apply(rec)
        expect(rec.limitingMag).toBeCloseTo(limitingMagnitude(s.aperture, s.bortle), 10)
        expect(effectiveLimit(s)).toBeCloseTo(rec.limitingMag, 10)
      }
    }
  })

  it('gives every recommended telescope a usable eyepiece range', () => {
    for (const t of TELESCOPES) {
      const s = { ...DEFAULT_SETTINGS, aperture: t.aperture, focalLength: t.focalLength }
      const eyepieces = Array.from({ length: LIMITS.eyepiece.max - LIMITS.eyepiece.min + 1 }, (_, i) => LIMITS.eyepiece.min + i)
      const usable = eyepieces.filter((ep) => {
        const mag = magnification({ ...s, eyepiece: ep })
        const pupil = exitPupil({ ...s, eyepiece: ep })
        return mag <= maxUsefulMagnification(t.aperture) && pupil >= 0.5 && pupil <= 7
      })
      expect(usable.length, t.id).toBeGreaterThan(5)
      // a low-power eyepiece for a wide view must exist: 5-7 mm exit pupil or close to it
      expect(Math.max(...usable.map((ep) => exitPupil({ ...s, eyepiece: ep }))), t.id).toBeGreaterThan(3)
    }
  })

  it('formulas agree with each other for every catalogue telescope', () => {
    for (const t of TELESCOPES) {
      for (const barlow of [1, 2, 3]) {
        for (const eyepiece of [6, 10, 25, 32]) {
          const s: SimulatorSettings = { ...DEFAULT_SETTINGS, aperture: t.aperture, focalLength: t.focalLength, barlow, eyepiece }
          const mag = (t.focalLength * barlow) / eyepiece
          expect(magnification(s)).toBeCloseTo(mag, 10)
          expect(trueFov(s)).toBeCloseTo(s.afov / mag, 10)
          expect(exitPupil(s)).toBeCloseTo(t.aperture / mag, 10)
          // exit pupil is also eyepiece focal length divided by the effective f-ratio
          expect(exitPupil(s)).toBeCloseTo(eyepiece / focalRatio(s), 10)
          expect(dawesLimit(t.aperture)).toBeCloseTo(116 / t.aperture, 10)
        }
      }
    }
  })

  it('limiting magnitude grows with aperture and falls with light pollution', () => {
    for (let b = 1; b < 9; b++) expect(limitingMagnitude(130, b)).toBeGreaterThan(limitingMagnitude(130, b + 1))
    for (let ap = 60; ap < 400; ap += 10) expect(limitingMagnitude(ap + 10, 5)).toBeGreaterThan(limitingMagnitude(ap, 5))
    expect(BORTLE_NELM).toHaveLength(9)
    expect(effectiveLimit({ ...DEFAULT_SETTINGS, darkAdapted: false })).toBeLessThan(effectiveLimit(DEFAULT_SETTINGS))
  })

  it('compares prices only after ranking, so a cheap telescope is never the first pick just for its price', () => {
    for (const a of ALL) {
      const [best, ...rest] = recommend(a)
      for (const r of rest.filter((x) => x.role === 'starter')) {
        expect(PRICES[r.telescope.id].to).toBeLessThanOrEqual(PRICES[best.telescope.id].from * 0.4)
      }
    }
  })
})
