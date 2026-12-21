import type { SkyObjectId } from '../data/skyObjects'

export interface SimulatorSettings {
  /** Telescope aperture, mm */
  aperture: number
  /** Telescope focal length, mm */
  focalLength: number
  /** Eyepiece focal length, mm */
  eyepiece: number
  /** Bortle sky class, 1-9 */
  bortle: number
  objectId: SkyObjectId
}

export type TelescopePreset = Pick<SimulatorSettings, 'aperture' | 'focalLength' | 'bortle'>

export const DEFAULT_SETTINGS: SimulatorSettings = {
  aperture: 130,
  focalLength: 650,
  eyepiece: 25,
  bortle: 5,
  objectId: 'starfield',
}

/** Allowed ranges and arrow steps of the numeric controls. */
export const LIMITS = {
  aperture: { min: 50, max: 400, step: 10 },
  focalLength: { min: 300, max: 3000, step: 10 },
  eyepiece: { min: 4, max: 40, step: 1 },
  bortle: { min: 1, max: 9, step: 1 },
} as const

/** Approximate naked-eye limiting magnitude for each Bortle class. */
export const BORTLE_NELM = [7.6, 7.3, 6.8, 6.3, 5.8, 5.3, 4.8, 4.3, 4.0]

export const BORTLE_LABELS = [
  'Ідеально темне небо',
  'Типове темне небо',
  'Сільське небо',
  'Сільсько-передмістя',
  'Передмістя',
  'Яскраве передмістя',
  'Передмістя / місто',
  'Місто',
  'Центр міста',
]

/** Apparent field of a typical eyepiece, degrees. */
export const EYEPIECE_AFOV = 52

export const magnification = (s: SimulatorSettings) => s.focalLength / s.eyepiece
export const focalRatio = (s: Pick<SimulatorSettings, 'aperture' | 'focalLength'>) =>
  s.focalLength / s.aperture
export const trueFov = (s: SimulatorSettings) => EYEPIECE_AFOV / magnification(s)
export const exitPupil = (s: SimulatorSettings) => s.aperture / magnification(s)
export const maxUsefulMagnification = (aperture: number) => aperture * 2

/** Telescopic limiting magnitude: NELM + 5·log10(D/7), where 7 mm is the dark-adapted pupil. */
export function limitingMagnitude(aperture: number, bortle: number): number {
  return BORTLE_NELM[bortle - 1] + 5 * Math.log10(aperture / 7)
}
