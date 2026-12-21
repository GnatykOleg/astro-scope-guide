import { describe, expect, it } from 'vitest'
import { PRICES } from '../data/prices'
import { TELESCOPES, type Target } from '../data/telescopes'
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
        expect(r.match).toBeLessThanOrEqual(100)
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
  it('has a price for every telescope', () => {
    for (const t of TELESCOPES) {
      const p = PRICES[t.id]
      expect(p, t.id).toBeDefined()
      expect(p.from).toBeLessThan(p.to)
    }
  })

  it('has unique ids and sane optics', () => {
    expect(new Set(TELESCOPES.map((t) => t.id)).size).toBe(TELESCOPES.length)
    for (const t of TELESCOPES) {
      expect(t.focalLength / t.aperture).toBeGreaterThan(3)
      expect(t.focalLength / t.aperture).toBeLessThan(15)
    }
  })
})

describe('catalog data', () => {
  it('has unique ids, prices, weight and extras for every telescope', () => {
    expect(new Set(TELESCOPES.map((t) => t.id)).size).toBe(TELESCOPES.length)
    for (const t of TELESCOPES) {
      expect(PRICES[t.id], t.id).toBeDefined()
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

  it('prefers a planetary scope over a Dobsonian for the Moon even when tinkering is fine', () => {
    const [best] = recommend({ location: 'yard', target: 'moon', ease: 'tinker' })
    expect(best.telescope.ratings.planetary).toBe(5)
  })

  it('adds a much cheaper starter when the best pick is expensive, never as the best', () => {
    const result = recommend({ location: 'car', target: 'deep', ease: 'tinker' })
    const starter = result.find((r) => r.role === 'starter')
    expect(starter).toBeDefined()
    expect(PRICES[starter!.telescope.id].to).toBeLessThanOrEqual(PRICES[result[0].telescope.id].from * 0.4)
    expect(result[0].role).toBe('best')
  })

  it('does not add a starter when the best pick is already cheap', () => {
    const cheap = allAnswers.map((a) => recommend(a)).filter((r) => PRICES[r[0].telescope.id].from < 250)
    for (const r of cheap) expect(r.some((x) => x.role === 'starter')).toBe(false)
  })

  it('shows the cheapest refractor as a starter for some answers', () => {
    const ids = allAnswers.flatMap((a) => recommend(a).filter((r) => r.role === 'starter').map((r) => r.telescope.id))
    expect(ids).toContain('refractor-70-700')
  })
})
