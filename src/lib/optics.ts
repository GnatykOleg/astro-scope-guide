import type { SkyObjectId } from '../data/skyObjects'

export interface SimulatorSettings {
  /** Апертура телескопа, мм */
  aperture: number
  /** Фокусна відстань телескопа, мм */
  focalLength: number
  /** Фокусна відстань окуляра, мм */
  eyepiece: number
  /** Клас неба за шкалою Бортла (1–9) */
  bortle: number
  /** Об’єкт спостереження */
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

/** Орієнтовна гранична зоряна величина неозброєного ока для кожного класу Бортла. */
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

/** Видиме поле окуляра, градуси (типовий окуляр 52°). */
export const EYEPIECE_AFOV = 52

export const magnification = (s: SimulatorSettings) => s.focalLength / s.eyepiece
export const focalRatio = (s: Pick<SimulatorSettings, 'aperture' | 'focalLength'>) =>
  s.focalLength / s.aperture
export const trueFov = (s: SimulatorSettings) => EYEPIECE_AFOV / magnification(s)
export const exitPupil = (s: SimulatorSettings) => s.aperture / magnification(s)
export const maxUsefulMagnification = (aperture: number) => aperture * 2

/** Гранична зоряна величина в телескоп: NELM + 5·lg(D/7), де 7 мм — зіниця ока. */
export function limitingMagnitude(aperture: number, bortle: number): number {
  return BORTLE_NELM[bortle - 1] + 5 * Math.log10(aperture / 7)
}
