import * as Astronomy from 'astronomy-engine'
import type { SkyObjectId } from '../data/skyObjects'
import { MOON_SYNODIC_DAYS } from './optics'

type Target = { id: SkyObjectId; body: Astronomy.Body } | { id: SkyObjectId; raHours: number; decDeg: number }

/** J2000 coordinates are fine here: precession shifts them by well under a degree. */
const TARGETS: Target[] = [
  { id: 'moon', body: Astronomy.Body.Moon },
  { id: 'jupiter', body: Astronomy.Body.Jupiter },
  { id: 'saturn', body: Astronomy.Body.Saturn },
  { id: 'm31', raHours: 0.712, decDeg: 41.27 },
  { id: 'm45', raHours: 3.79, decDeg: 24.12 },
  { id: 'dc', raHours: 2.35, decDeg: 57.13 },
  { id: 'm42', raHours: 5.588, decDeg: -5.39 },
  { id: 'm13', raHours: 16.695, decDeg: 36.46 },
  { id: 'm57', raHours: 18.893, decDeg: 33.03 },
]

const STEP_MIN = 20
/** Nautical twilight ends: the sky is dark enough for planets and bright deep-sky objects (-18° is full astronomical night). */
export const NIGHT_SUN_ALT = -12
const LOW_ALT = 25
const MIN_ALT = 10

export type Verdict = 'good' | 'low' | 'never'

export interface TonightEntry {
  id: SkyObjectId
  /** Highest altitude reached while the Sun is below the night threshold, degrees */
  maxAlt: number
  bestTime: Date
  verdict: Verdict
  /** The Moon is bright and above the horizon at the best time */
  moonWash: boolean
}

export interface TonightReport {
  entries: TonightEntry[]
  moonAge: number
  moonIllumination: number
  /** True when the Sun gets below -18° (no twilight glow all night) */
  fullDark: boolean
  /** First and last sample with the Sun below the night threshold; null when there is no such night */
  nightStart: Date | null
  nightEnd: Date | null
}

function altitude(target: Target, time: Astronomy.AstroTime, observer: Astronomy.Observer): number {
  let ra: number
  let dec: number
  if ('body' in target) {
    const eq = Astronomy.Equator(target.body, time, observer, true, true)
    ra = eq.ra
    dec = eq.dec
  } else {
    ra = target.raHours
    dec = target.decDeg
  }
  return Astronomy.Horizon(time, observer, ra, dec, 'normal').altitude
}

/** Evening of the given calendar date ('YYYY-MM-DD'): the 24 h starting at local solar noon. */
export function tonightReport(dateIso: string, lat: number, lon: number): TonightReport {
  const [y, m, d] = dateIso.split('-').map(Number)
  const start = Date.UTC(y, m - 1, d, 12) - (lon / 15) * 3_600_000
  const observer = new Astronomy.Observer(lat, lon, 0)
  const sun: Target = { id: 'starfield', body: Astronomy.Body.Sun }
  const moon = TARGETS[0]

  const night: { date: Date; time: Astronomy.AstroTime }[] = []
  let minSun = 90
  for (let i = 0; i <= (24 * 60) / STEP_MIN; i++) {
    const date = new Date(start + i * STEP_MIN * 60_000)
    const time = Astronomy.MakeTime(date)
    const sunAlt = altitude(sun, time, observer)
    minSun = Math.min(minSun, sunAlt)
    if (sunAlt < NIGHT_SUN_ALT) night.push({ date, time })
  }

  const midnight = Astronomy.MakeTime(new Date(start + 12 * 3_600_000))
  const moonIllumination = Astronomy.Illumination(Astronomy.Body.Moon, midnight).phase_fraction
  const moonAge = (Astronomy.MoonPhase(midnight) / 360) * MOON_SYNODIC_DAYS

  const entries = TARGETS.map((target): TonightEntry => {
    let best = { alt: -90, date: new Date(start), time: midnight }
    for (const s of night) {
      const alt = altitude(target, s.time, observer)
      if (alt > best.alt) best = { alt, date: s.date, time: s.time }
    }
    const verdict: Verdict = best.alt < MIN_ALT ? 'never' : best.alt < LOW_ALT ? 'low' : 'good'
    const deepSky = !('body' in target)
    const moonWash = deepSky && moonIllumination > 0.5 && altitude(moon, best.time, observer) > MIN_ALT
    return { id: target.id, maxAlt: best.alt, bestTime: best.date, verdict, moonWash }
  })

  const rank = { good: 0, low: 1, never: 2 }
  entries.sort((a, b) => rank[a.verdict] - rank[b.verdict] || b.maxAlt - a.maxAlt)
  return {
    entries,
    moonAge,
    moonIllumination,
    fullDark: minSun < -18,
    nightStart: night[0]?.date ?? null,
    nightEnd: night.at(-1)?.date ?? null,
  }
}
