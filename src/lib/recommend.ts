import { PRICES } from '../data/prices'
import { TELESCOPES, type Target, type Telescope } from '../data/telescopes'
import { msg, tr } from '../i18n/translate'
import { limitingMagnitude, type TelescopePreset } from './optics'

export type LocationId = 'balcony' | 'yard' | 'car'
export type EaseId = 'easy' | 'tinker'

export interface Answers {
  location: LocationId
  target: Target
  ease: EaseId
}

export type RecommendationRole = 'best' | 'alternative' | 'starter'

export interface Recommendation {
  role: RecommendationRole
  telescope: Telescope
  match: number
  reasons: string[]
  preset: TelescopePreset
  bortleHint: string
  limitingMag: number
}

const LOCATIONS: Record<LocationId, { bortle: number; hint: string }> = {
  balcony: {
    bortle: 8,
    hint: msg('Міський балкон — це приблизно Bortle 8: видно лише яскраві зорі (до ~4,3 m), Чумацького Шляху немає. Галактики й туманності майже недосяжні, зате Місяць, планети та подвійні зорі показують себе чудово.'),
  },
  yard: {
    bortle: 6,
    hint: msg('Приватний двір або дача на околиці — зазвичай Bortle 5–6 (гранична величина ~5,3 m). Чумацький Шлях ледь вгадується; яскраві скупчення й туманності (M42, M13, M31) видно, слабкі — вже ні.'),
  },
  car: {
    bortle: 3,
    hint: msg('Виїзд за місто, подалі від великих населених пунктів, — це Bortle 3 (до ~6,8 m). Чумацький Шлях має структуру, а галактики й туманності розкриваються по-справжньому.'),
  },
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
  // willing to tinker means every telescope is acceptable; simpler ones keep a small edge
  return 3.5 + t.ratings.ease * 0.3
}

/** Heavy telescopes are impractical where there is no room or the scope must be carried far. */
function practicality(t: Telescope, location: LocationId): number {
  const { portability } = t.ratings
  if (location === 'balcony') return portability <= 2 ? 0.55 : portability === 3 ? 0.9 : 1
  if (location === 'yard') return portability <= 1 ? 0.85 : 1
  return 1
}

const MAX_SCORE = 5 * 3 + 5 * 2 + 5 * 2

function buildReasons(t: Telescope, a: Answers): string[] {
  const reasons: string[] = []
  const { portability } = t.ratings
  if (a.location === 'balcony') {
    reasons.push(
      portability >= 4
        ? tr('Компактна труба зручна для балкона, де мало місця.')
        : tr('Для балкона він громіздкий: розгляньте виніс у двір чи на дах.'),
    )
  } else if (a.location === 'yard') {
    reasons.push(
      portability >= 3
        ? tr('Легко виноситься у двір і швидко готується до спостережень.')
        : tr('У дворі чи на дачі його зручно залишати вдома у зібраному вигляді й виносити на ніч.'),
    )
  } else {
    reasons.push(
      t.aperture >= 200
        ? tr('На виїздах за місто на темному небі велика апертура розкривається повністю.')
        : tr('Легко вмістити в авто й швидко розгорнути на виїзді.'),
    )
  }

  reasons.push(tr(t.targetNotes[a.target]))

  if (a.ease === 'easy') {
    reasons.push(
      t.ratings.ease >= 4
        ? tr('Зазвичай не потребує юстування: дістав, навів і дивишся.')
        : tr('Потребує юстування (кілька хвилин раз на кілька виїздів) — це компроміс заради більшої апертури.'),
    )
  } else {
    reasons.push(
      tr('Ви готові налаштовувати техніку: апертура {mm} мм дає більше світла й деталей за ті самі гроші.', { mm: t.aperture }),
    )
  }

  return reasons
}

const rankAll = (answers: Answers) =>
  TELESCOPES.map((t) => {
    const raw =
      targetScore(t, answers.target) * 3 + locationScore(t, answers.location) * 2 + easeScore(t, answers.ease) * 2
    return { t, score: raw * practicality(t, answers.location) }
  }).sort((x, y) => y.score - x.score)

type Scored = ReturnType<typeof rankAll>

const isPicked = (scored: Scored, index: number) => index < 2 && scored[index].score >= scored[0].score * 0.8

/**
 * When the best pick is expensive, also offers the cheapest sensible way to start.
 * Prices never affect the ranking; they only decide whether this extra card is shown.
 */
function findStarter(scored: Scored): Scored[number] | undefined {
  const top = PRICES[scored[0].t.id]
  if (top.from < 250) return undefined
  return scored.find((s, i) => !isPicked(scored, i) && PRICES[s.t.id].to <= top.from * 0.4)
}

const isShown = (scored: Scored, index: number) => isPicked(scored, index) || scored[index] === findStarter(scored)

export interface Rejection {
  telescope: Telescope
  match: number
  reason: string
}

/** The first answer-specific weakness of a telescope, or a generic comparison when it has none. */
function rejectionReason(t: Telescope, best: Telescope, a: Answers, match: number, bestMatch: number): string {
  if (a.location === 'balcony' && t.ratings.portability <= 2) return tr('Громіздкий для балкона: важко виносити й ніде зберігати.')
  if (a.target === 'deep' && t.ratings.deepSky <= 2) return tr('Для галактик і туманностей замало апертури чи надто довгий фокус.')
  if (a.target === 'moon' && t.ratings.planetary <= 3) return tr('На Місяці й планетах поступається варіантам із вищим контрастом.')
  if (a.ease === 'easy' && t.ratings.ease <= 3) return tr('Потребує юстування або налаштування, а ви хочете «дістав і дивись».')
  if (t.aperture < best.aperture * 0.8) return tr('Менша апертура ({a} мм проти {b} мм): менше світла й деталей.', { a: t.aperture, b: best.aperture })
  return tr('За сукупністю ваших відповідей трохи поступається ({match}% проти {best}%).', { match, best: bestMatch })
}

/** Telescopes that were not recommended, with the reason for each. */
export function explainRejected(answers: Answers): Rejection[] {
  const scored = rankAll(answers)
  const best = scored[0]
  const bestMatch = Math.round((best.score / MAX_SCORE) * 100)
  return scored
    .filter((_, i) => !isShown(scored, i))
    .map(({ t, score }) => {
      const match = Math.min(99, Math.round((score / MAX_SCORE) * 100))
      return { telescope: t, match, reason: rejectionReason(t, best.t, answers, match, bestMatch) }
    })
}

export function recommend(answers: Answers): Recommendation[] {
  const loc = LOCATIONS[answers.location]

  const scored = rankAll(answers)

  const picks = scored.filter((_, i) => isPicked(scored, i)).map((s, i) => ({ ...s, role: (i === 0 ? 'best' : 'alternative') as RecommendationRole }))
  const starter = findStarter(scored)
  if (starter) picks.push({ ...starter, role: 'starter' })

  return picks.map(({ t, score, role }) => ({
    role,
    telescope: t,
    match: Math.min(99, Math.round((score / MAX_SCORE) * 100)),
    reasons: role === 'starter' ? [tr('Недорогий старт: коштує в кілька разів менше за головну рекомендацію, тож можна спершу переконатися, що хобі вам до душі.'), ...buildReasons(t, answers)] : buildReasons(t, answers),
    preset: { aperture: t.aperture, focalLength: t.focalLength, bortle: loc.bortle },
    bortleHint: tr(loc.hint),
    limitingMag: limitingMagnitude(t.aperture, loc.bortle),
  }))
}
