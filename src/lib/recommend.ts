import { TELESCOPES, type Target, type Telescope } from '../data/telescopes'
import { limitingMagnitude, type TelescopePreset } from './optics'

export type BudgetId = 'lt5k' | '5-15k' | '15-35k' | 'gt35k'
export type LocationId = 'balcony' | 'yard' | 'car'
export type EaseId = 'easy' | 'tinker'

export interface Answers {
  budget: BudgetId
  location: LocationId
  target: Target
  ease: EaseId
}

export interface Recommendation {
  telescope: Telescope
  /** Відсоток відповідності відповідям, 0–100 */
  match: number
  reasons: string[]
  preset: TelescopePreset
  bortleHint: string
  limitingMag: number
}

/** Межі бюджету, ₴ (верхня межа не включається). */
const BUDGETS: Record<BudgetId, { min: number; max: number; tier: number }> = {
  lt5k: { min: 0, max: 5000, tier: 0 },
  '5-15k': { min: 5000, max: 15000, tier: 1 },
  '15-35k': { min: 15000, max: 35000, tier: 2 },
  gt35k: { min: 35000, max: Infinity, tier: 3 },
}

const LOCATIONS: Record<LocationId, { bortle: number; hint: string }> = {
  balcony: {
    bortle: 8,
    hint: 'Міський балкон — це приблизно Bortle 8: видно лише яскраві зорі (до ~4,3 m), Чумацького Шляху немає. Галактики й туманності майже недосяжні, зате Місяць, планети та подвійні зорі показують себе чудово.',
  },
  yard: {
    bortle: 6,
    hint: 'Приватний двір або дача на околиці — зазвичай Bortle 5–6 (гранична величина ~5,3 m). Чумацький Шлях ледь вгадується; яскраві скупчення й туманності (M42, M13, M31) видно, слабкі — вже ні.',
  },
  car: {
    bortle: 3,
    hint: 'Виїзд за місто, подалі від великих населених пунктів, — це Bortle 3 (до ~6,8 m). Чумацький Шлях має структуру, а галактики й туманності розкриваються по-справжньому.',
  },
}

const tierOfPrice = (price: number) => (price < 5000 ? 0 : price < 15000 ? 1 : price < 35000 ? 2 : 3)

/** Оцінка бюджету 0–3, або null, якщо телескоп дорожчий за бюджет. */
function budgetScore(t: Telescope, budget: BudgetId): number | null {
  const b = BUDGETS[budget]
  if (t.priceFrom >= b.max) return null
  if (t.priceTo > b.min) return 3
  const gap = b.tier - tierOfPrice((t.priceFrom + t.priceTo) / 2)
  return gap <= 1 ? 1.5 : 0
}

function targetScore(t: Telescope, target: Target): number {
  if (target === 'moon') return t.ratings.planetary
  if (target === 'deep') return t.ratings.deepSky
  return (t.ratings.planetary + t.ratings.deepSky) / 2
}

function locationScore(t: Telescope, location: LocationId): number {
  const { portability, deepSky, planetary } = t.ratings
  if (location === 'balcony') return (portability * 2 + planetary) / 3
  if (location === 'yard') return (portability + deepSky + planetary) / 3
  return (deepSky * 2 + planetary) / 3
}

function easeScore(t: Telescope, ease: EaseId): number {
  if (ease === 'easy') return t.ratings.ease
  return Math.min(5, t.aperture / 50)
}

const MAX_SCORE = 5 * 2 + 5 * 3 + 5 * 2 + 5 * 2

const rub = (n: number) => `${n.toLocaleString('uk-UA')} ₴`

function buildReasons(t: Telescope, a: Answers): string[] {
  const reasons: string[] = []
  const b = BUDGETS[a.budget]

  reasons.push(
    t.priceTo > b.min
      ? `Вкладається у ваш бюджет: орієнтовно ${rub(t.priceFrom)} – ${rub(t.priceTo)}.`
      : `Коштує орієнтовно ${rub(t.priceFrom)} – ${rub(t.priceTo)} — з запасом у межах бюджету, решту можна витратити на окуляри чи монтування.`,
  )

  const { portability } = t.ratings
  if (a.location === 'balcony') {
    reasons.push(
      portability >= 4
        ? 'Компактна труба зручна для балкона, де мало місця.'
        : 'Для балкона він громіздкий: розгляньте виніс у двір чи на дах.',
    )
  } else if (a.location === 'yard') {
    reasons.push(
      portability >= 3
        ? 'Легко виноситься у двір і швидко готується до спостережень.'
        : 'У дворі чи на дачі його зручно залишати вдома у зібраному вигляді й виносити на ніч.',
    )
  } else {
    reasons.push(
      t.aperture >= 200
        ? 'На виїздах за місто на темному небі велика апертура розкривається повністю.'
        : 'Легко вмістити в авто й швидко розгорнути на виїзді.',
    )
  }

  reasons.push(t.targetNotes[a.target])

  if (a.ease === 'easy') {
    reasons.push(
      t.ratings.ease >= 4
        ? 'Не потребує юстування: дістав, навів і дивишся.'
        : 'Потребує юстування (кілька хвилин раз на кілька виїздів) — це компроміс заради більшої апертури.',
    )
  } else {
    reasons.push(
      `Ви готові налаштовувати техніку: апертура ${t.aperture} мм дає більше світла й деталей за ті самі гроші.`,
    )
  }

  return reasons
}

export function recommend(answers: Answers): Recommendation[] {
  const loc = LOCATIONS[answers.location]

  const scored = TELESCOPES.flatMap((t) => {
    const budget = budgetScore(t, answers.budget)
    if (budget === null) return []
    const score =
      (budget / 3) * 5 * 2 +
      targetScore(t, answers.target) * 3 +
      locationScore(t, answers.location) * 2 +
      easeScore(t, answers.ease) * 2
    return [{ t, score }]
  }).sort((x, y) => y.score - x.score)

  const top = scored[0]
  const picks = [top, scored[1]].filter((s) => s && s.score >= top.score * 0.8)

  return picks.map(({ t, score }) => ({
    telescope: t,
    match: Math.round((score / MAX_SCORE) * 100),
    reasons: buildReasons(t, answers),
    preset: { aperture: t.aperture, focalLength: t.focalLength, bortle: loc.bortle },
    bortleHint: loc.hint,
    limitingMag: limitingMagnitude(t.aperture, loc.bortle),
  }))
}
