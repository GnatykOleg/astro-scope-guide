import { asset } from '../lib/asset'
import type { TelescopeDesign } from './telescopes'

export interface TelescopePhoto {
  src: string
  alt: string
  /** Автор; null, якщо не вказаний (public domain / невідомий) */
  author: string | null
  license: string
  licenseUrl: string | null
  /** Сторінка файлу на Wikimedia Commons */
  page: string
}

/** Фото з Wikimedia Commons. Лише вільні ліцензії; авторство показується в інтерфейсі. */
export const TELESCOPE_PHOTOS: Record<TelescopeDesign, TelescopePhoto> = {
  refractor: {
    src: asset('telescopes/refractor.jpg'),
    alt: 'Рефрактор на екваторіальній монтировці',
    author: 'Peterye2005',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Celestron_Powerseeker_80eq_telescope.JPG',
  },
  newtonian: {
    src: asset('telescopes/newtonian.jpg'),
    alt: 'Рефлектор Ньютона 150/750 на екваторіальному монтуванні',
    author: null,
    license: 'Public domain',
    licenseUrl: null,
    page: 'https://commons.wikimedia.org/wiki/File:Newton_150-750_Celestron.jpg',
  },
  dobsonian: {
    src: asset('telescopes/dobsonian.jpg'),
    alt: 'Добсон на монтуванні Добсона',
    author: 'Morn',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Meade_LightBridge_Mini_114.jpg',
  },
  maksutov: {
    src: asset('telescopes/maksutov.jpg'),
    alt: 'Максутов-Кассегрен на вилчастій монтировці',
    author: null,
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Meade_ETX_90.jpg',
  },
}
