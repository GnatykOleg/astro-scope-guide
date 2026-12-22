import { describe, expect, it } from 'vitest'
import { TELESCOPES, needsCollimation, type Target } from '../data/telescopes'
import { explainRejected, recommend, type Answers, type EaseId, type LocationId } from './recommend'

const LOCATIONS: LocationId[] = ['balcony', 'yard', 'car']
const TARGETS: Target[] = ['moon', 'deep', 'universal']
const EASES: EaseId[] = ['easy', 'tinker']

const allAnswers = LOCATIONS.flatMap((location) =>
  TARGETS.flatMap((target) => EASES.map((ease): Answers => ({ location, target, ease }))),
)

describe('recommend', () => {
  it('returns one to three ranked telescopes for every combination of answers', () => {
    for (const a of allAnswers) {
      const result = recommend(a)
      expect(result.length, JSON.stringify(a)).toBeGreaterThanOrEqual(1)
      expect(result.length).toBeLessThanOrEqual(3)
      if (result.length >= 2) expect(result[0].match).toBeGreaterThanOrEqual(result[1].match)
      expect(result[0].role).toBe('best')
    }
  })

  it('never recommends the same telescope twice', () => {
    for (const a of allAnswers) {
      const ids = recommend(a).map((r) => r.telescope.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('keeps match percentages within 0-100', () => {
    for (const a of allAnswers) {
      for (const r of recommend(a)) {
        expect(r.match).toBeGreaterThan(0)
        expect(r.match).toBeLessThanOrEqual(99)
      }
    }
  })

  it('prefers a big Dobsonian for deep sky under a dark sky when tinkering is fine', () => {
    const [best] = recommend({ location: 'car', target: 'deep', ease: 'tinker' })
    expect(best.telescope.design).toBe('dobsonian')
  })

  it('prefers a compact no-collimation scope for planets from a balcony', () => {
    const [best] = recommend({ location: 'balcony', target: 'moon', ease: 'easy' })
    expect(['maksutov', 'refractor']).toContain(best.telescope.design)
  })

  it('uses the Bortle class of the chosen location', () => {
    expect(recommend({ location: 'balcony', target: 'moon', ease: 'easy' })[0].preset.bortle).toBe(8)
    expect(recommend({ location: 'yard', target: 'moon', ease: 'easy' })[0].preset.bortle).toBe(6)
    expect(recommend({ location: 'car', target: 'moon', ease: 'easy' })[0].preset.bortle).toBe(3)
  })

  it('applies the telescope aperture and focal length to the preset', () => {
    const [best] = recommend({ location: 'yard', target: 'universal', ease: 'easy' })
    expect(best.preset.aperture).toBe(best.telescope.aperture)
    expect(best.preset.focalLength).toBe(best.telescope.focalLength)
  })
})

describe('catalog data', () => {
  it('has unique ids and sane optics', () => {
    expect(new Set(TELESCOPES.map((t) => t.id)).size).toBe(TELESCOPES.length)
    for (const t of TELESCOPES) {
      expect(t.focalLength / t.aperture).toBeGreaterThan(3)
      expect(t.focalLength / t.aperture).toBeLessThan(15)
    }
  })
})

describe('catalog data', () => {
  it('has unique ids, weight and extras for every telescope', () => {
    expect(new Set(TELESCOPES.map((t) => t.id)).size).toBe(TELESCOPES.length)
    for (const t of TELESCOPES) {
      expect(t.weightKg, t.id).toBeGreaterThan(0)
      expect(t.lengthCm, t.id).toBeGreaterThan(0)
      expect(t.extras.length, t.id).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('explainRejected', () => {
  it('lists exactly the telescopes that were not shown, each with a reason', () => {
    for (const a of allAnswers) {
      const picked = recommend(a).map((r) => r.telescope.id)
      const rejected = explainRejected(a)
      expect(picked.length + rejected.length, JSON.stringify(a)).toBe(TELESCOPES.length)
      for (const r of rejected) {
        expect(picked).not.toContain(r.telescope.id)
        expect(r.reason.length).toBeGreaterThan(10)
      }
    }
  })

  it('names the portability problem for a big Dobsonian on a balcony', () => {
    const big = explainRejected({ location: 'balcony', target: 'universal', ease: 'easy' }).find((r) => r.telescope.id === 'dobson-250-1200')
    expect(big?.reason).toContain('балкона')
  })
})

describe('practical recommendations', () => {
  it('never puts a heavy telescope first for a balcony', () => {
    for (const target of TARGETS) {
      for (const ease of EASES) {
        const [best] = recommend({ location: 'balcony', target, ease })
        expect(best.telescope.ratings.portability, `${target}/${ease}`).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('offers no collimation-needing alternative in easy mode', () => {
    for (const location of LOCATIONS) {
      for (const target of TARGETS) {
        const result = recommend({ location, target, ease: 'easy' })
        for (const r of result) expect(needsCollimation(r.telescope), `${location}/${target}`).toBe(false)
      }
    }
  })

  it('changes the first pick between easy and tinker for the dark-sky and deep-sky cases', () => {
    for (const location of ['yard', 'car'] as LocationId[]) {
      const easy = recommend({ location, target: 'deep', ease: 'easy' })[0].telescope.id
      const tinker = recommend({ location, target: 'deep', ease: 'tinker' })[0].telescope.id
      expect(easy, location).not.toBe(tinker)
    }
  })

  it('picks a larger aperture when the user is happy to tinker', () => {
    const easy = recommend({ location: 'car', target: 'deep', ease: 'easy' })[0].telescope.aperture
    const tinker = recommend({ location: 'car', target: 'deep', ease: 'tinker' })[0].telescope.aperture
    expect(tinker).toBeGreaterThan(easy)
  })

  it('never claims "no collimation needed" for a Newtonian or Dobsonian', () => {
    for (const a of allAnswers) {
      for (const r of recommend(a)) {
        const text = r.reasons.join(' ')
        if (needsCollimation(r.telescope)) expect(text).not.toMatch(/не потребує юстування/)
      }
    }
  })
})

type Combo = `${LocationId}/${Target}/${EaseId}`

/** The full expected matrix: any change to the scoring that moves a pick must be a conscious decision. */
const EXPECTED: Record<Combo, string[]> = {
  'balcony/moon/easy': ['mak-102-1300', 'refractor-ed-80-600', 'mak-127-1500'],
  'balcony/moon/tinker': ['newton-150-750', 'dobson-150-750', 'dobson-114-450'],
  'balcony/deep/easy': ['refractor-80-400', 'refractor-ed-80-600', 'mak-102-1300'],
  'balcony/deep/tinker': ['dobson-114-450', 'newton-150-750', 'dobson-150-750'],
  'balcony/universal/easy': ['mak-102-1300', 'refractor-ed-80-600', 'refractor-80-400'],
  'balcony/universal/tinker': ['dobson-114-450', 'newton-150-750', 'dobson-150-750'],
  'yard/moon/easy': ['mak-102-1300', 'mak-127-1500', 'refractor-ed-80-600'],
  'yard/moon/tinker': ['dobson-200-1200', 'dobson-250-1200', 'newton-150-750'],
  'yard/deep/easy': ['refractor-80-400', 'refractor-102-500', 'refractor-ed-80-600'],
  'yard/deep/tinker': ['dobson-200-1200', 'dobson-250-1200', 'newton-150-750'],
  'yard/universal/easy': ['mak-102-1300', 'refractor-ed-80-600', 'mak-127-1500'],
  'yard/universal/tinker': ['dobson-200-1200', 'dobson-250-1200', 'newton-150-750'],
  'car/moon/easy': ['mak-102-1300', 'mak-127-1500', 'refractor-ed-80-600'],
  'car/moon/tinker': ['dobson-250-1200', 'dobson-200-1200'],
  'car/deep/easy': ['refractor-102-500', 'refractor-80-400', 'refractor-ed-80-600'],
  'car/deep/tinker': ['dobson-250-1200', 'dobson-200-1200'],
  'car/universal/easy': ['refractor-102-500', 'mak-102-1300', 'mak-127-1500'],
  'car/universal/tinker': ['dobson-250-1200', 'dobson-200-1200'],
}

describe('recommendation matrix', () => {
  it('matches the reviewed picks for every combination of answers', () => {
    for (const a of allAnswers) {
      const ids = recommend(a).map((r) => r.telescope.id)
      expect(ids, `${a.location}/${a.target}/${a.ease}`).toEqual(EXPECTED[`${a.location}/${a.target}/${a.ease}`])
    }
  })

  it('has only the best pick and alternatives', () => {
    for (const a of allAnswers) {
      const roles = recommend(a).map((r) => r.role)
      expect(roles[0]).toBe('best')
      for (const r of roles.slice(1)) expect(r).toBe('alternative')
    }
  })

  it('never shows small simple refractors to someone who is ready to tinker on dark skies', () => {
    for (const location of ['yard', 'car'] as LocationId[]) {
      for (const target of TARGETS) {
        for (const r of recommend({ location, target, ease: 'tinker' })) {
          expect(r.telescope.design, `${location}/${target}`).not.toBe('refractor')
        }
      }
    }
  })

  it('only recommends telescopes that need collimation to someone ready to tinker', () => {
    for (const a of allAnswers.filter((x) => x.ease === 'tinker')) {
      for (const r of recommend(a)) expect(needsCollimation(r.telescope), JSON.stringify(a)).toBe(true)
    }
  })

  it('never puts a refractor among the picks when tinkering, whatever the place', () => {
    for (const a of allAnswers.filter((x) => x.ease === 'tinker')) {
      for (const r of recommend(a)) expect(r.telescope.design, JSON.stringify(a)).not.toBe('refractor')
    }
  })

  it('gives tinkerers at least as much aperture as easy mode for the same place and target', () => {
    for (const location of LOCATIONS) {
      for (const target of TARGETS) {
        const easy = recommend({ location, target, ease: 'easy' })[0].telescope.aperture
        const tinker = recommend({ location, target, ease: 'tinker' })[0].telescope.aperture
        expect(tinker, `${location}/${target}`).toBeGreaterThanOrEqual(easy)
      }
    }
  })

  it('keeps heavy telescopes off the balcony', () => {
    for (const a of allAnswers.filter((x) => x.location === 'balcony')) {
      for (const r of recommend(a)) expect(r.telescope.ratings.portability, JSON.stringify(a)).toBeGreaterThanOrEqual(3)
    }
  })

  it('gives deep-sky seekers on dark skies a big mirror when they tinker', () => {
    for (const location of ['yard', 'car'] as LocationId[]) {
      expect(recommend({ location, target: 'deep', ease: 'tinker' })[0].telescope.aperture).toBeGreaterThanOrEqual(200)
    }
  })

  it('gives the Moon and planets a high-contrast instrument in easy mode', () => {
    for (const location of LOCATIONS) {
      expect(recommend({ location, target: 'moon', ease: 'easy' })[0].telescope.ratings.planetary).toBe(5)
    }
  })

  it('differs between easy and tinker wherever the place allows a bigger mirror', () => {
    for (const location of ['yard', 'car'] as LocationId[]) {
      for (const target of TARGETS) {
        const easy = recommend({ location, target, ease: 'easy' })[0].telescope.id
        const tinker = recommend({ location, target, ease: 'tinker' })[0].telescope.id
        expect(easy, `${location}/${target}`).not.toBe(tinker)
      }
    }
  })
})
