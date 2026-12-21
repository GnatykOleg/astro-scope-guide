import type { SkyObjectId } from '../data/skyObjects'
import { msg } from '../i18n/translate'

export interface SimulatorSettings {
  /** Telescope aperture, mm */
  aperture: number
  /** Telescope focal length, mm */
  focalLength: number
  /** Eyepiece focal length, mm */
  eyepiece: number
  /** Bortle sky class, 1-9 */
  bortle: number
  /** Eyepiece apparent field of view, degrees */
  afov: number
  /** Barlow lens multiplier */
  barlow: number
  /** Atmospheric seeing class, 1 (excellent) to 5 (bad) */
  seeing: number
  /** Moon age in days since new moon, 0-29 */
  moonAge: number
  /** Whether the eye is dark-adapted (≈ 20+ min without bright light) */
  darkAdapted: boolean
  objectId: SkyObjectId
}

export type TelescopePreset = Pick<SimulatorSettings, 'aperture' | 'focalLength' | 'bortle'>

export const DEFAULT_SETTINGS: SimulatorSettings = {
  aperture: 130,
  focalLength: 650,
  eyepiece: 25,
  bortle: 5,
  afov: 52,
  barlow: 1,
  seeing: 2,
  moonAge: 15,
  darkAdapted: true,
  objectId: 'starfield',
}

/** Allowed ranges and arrow steps of the numeric controls. */
export const LIMITS = {
  aperture: { min: 50, max: 400, step: 10 },
  focalLength: { min: 300, max: 3000, step: 10 },
  eyepiece: { min: 4, max: 40, step: 1 },
  bortle: { min: 1, max: 9, step: 1 },
  seeing: { min: 1, max: 5, step: 1 },
  moonAge: { min: 0, max: 29, step: 1 },
} as const

/** Approximate naked-eye limiting magnitude for each Bortle class. */
export const BORTLE_NELM = [7.6, 7.3, 6.8, 6.3, 5.8, 5.3, 4.8, 4.3, 4.0]

export const BORTLE_LABELS = [
  msg('Ідеально темне небо'),
  msg('Типове темне небо'),
  msg('Сільське небо'),
  msg('Сільсько-передмістя'),
  msg('Передмістя'),
  msg('Яскраве передмістя'),
  msg('Передмістя / місто'),
  msg('Місто'),
  msg('Центр міста'),
]

/** Typical eyepiece designs and their apparent field of view, degrees. */
export const EYEPIECE_TYPES = [
  { afov: 45, label: msg('Простий (Кельнер) · 45°') },
  { afov: 52, label: msg('Плессл · 52°') },
  { afov: 68, label: msg('Ширококутний · 68°') },
  { afov: 82, label: msg('Надширокий · 82°') },
] as const

export const BARLOW_OPTIONS = [1, 2, 3] as const

/** Typical seeing (blur from air turbulence), arcseconds. */
export const SEEING_ARCSEC = [0.7, 1.2, 2, 3, 4.5]
export const SEEING_LABELS = [msg('Відмінний'), msg('Добрий'), msg('Середній'), msg('Поганий'), msg('Дуже поганий')]

/** Nearest known eyepiece field, so arbitrary input still maps to a listed design. */
export const snapAfov = (afov: number) =>
  EYEPIECE_TYPES.reduce((best, t) => (Math.abs(t.afov - afov) < Math.abs(best.afov - afov) ? t : best)).afov

/** Focal length with the Barlow lens in the light path. */
export const effectiveFocal = (s: Pick<SimulatorSettings, 'focalLength' | 'barlow'>) => s.focalLength * s.barlow
export const magnification = (s: SimulatorSettings) => effectiveFocal(s) / s.eyepiece
export const focalRatio = (s: Pick<SimulatorSettings, 'aperture' | 'focalLength' | 'barlow'>) =>
  effectiveFocal(s) / s.aperture
export const trueFov = (s: SimulatorSettings) => s.afov / magnification(s)
/** Dawes resolution limit, arcseconds. */
export const dawesLimit = (aperture: number) => 116 / aperture
export const exitPupil = (s: SimulatorSettings) => s.aperture / magnification(s)
export const maxUsefulMagnification = (aperture: number) => aperture * 2

/** Telescopic limiting magnitude: NELM + 5·log10(D/7), where 7 mm is the dark-adapted pupil. */
export function limitingMagnitude(aperture: number, bortle: number): number {
  return BORTLE_NELM[bortle - 1] + 5 * Math.log10(aperture / 7)
}

/** Magnitudes lost by an eye that has not adapted to the dark. */
export const UNADAPTED_PENALTY = 1.2

export const effectiveLimit = (s: SimulatorSettings) =>
  limitingMagnitude(s.aperture, s.bortle) - (s.darkAdapted ? 0 : UNADAPTED_PENALTY)

export const MOON_SYNODIC_DAYS = 29.53

export function moonPhaseName(age: number): string {
  const names = [msg('Новий місяць'), msg('Молодий серп'), msg('Перша чверть'), msg('Зростаючий'), msg('Повня'), msg('Спадний'), msg('Остання чверть'), msg('Старий серп')]
  return names[Math.floor(((age / MOON_SYNODIC_DAYS) * 8 + 0.5) % 8)]
}
