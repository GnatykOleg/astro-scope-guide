import { asset } from '../lib/asset'
export type ObjectCategory = 'stars' | 'planets' | 'deepsky'

export type SkyObjectId = 'starfield' | 'moon' | 'jupiter' | 'saturn' | 'm31' | 'm42' | 'm13' | 'm45' | 'm57' | 'dc'

export interface SkyImage {
  src: string
  /**
   * Angular width of the photo, arcminutes (sets its scale in the field). Checked against known
   * separations: M31-M32 (24'), Alcyone-Electra (36'), Double Cluster (28'), M42 (30' mosaic per its
   * source page), M13 (3.3' per its source page), M57 bright ring (1.4' major axis).
   */
  widthArcmin: number
  author: string
  license: string
  licenseUrl: string | null
  page: string
}

export interface SkyObject {
  id: SkyObjectId
  name: string
  category: ObjectCategory
  /** Largest angular dimension, arcminutes */
  sizeArcmin: number
  magnitude: number
  /** Mean surface brightness, mag per square arcminute (extended objects only) */
  surfaceBrightness?: number
  note: string
  image?: SkyImage
}

export const CATEGORY_LABELS: Record<ObjectCategory, string> = {
  stars: 'Зорі',
  planets: 'Планети',
  deepsky: 'Deep Sky',
}

export const SKY_OBJECTS: SkyObject[] = [
  {
    id: 'starfield',
    name: 'Зоряне поле',
    category: 'stars',
    sizeArcmin: 0,
    magnitude: 0,
    note: 'Густота зір залежить від граничної величини та поля зору.',
  },
  {
    id: 'moon',
    name: 'Місяць',
    category: 'planets',
    sizeArcmin: 31,
    magnitude: -12.7,
    note: 'Диск ≈ 31′.',
    image: { src: asset('sky/moon.webp'), widthArcmin: 31, author: 'Gregory H. Revera', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg' },
  },
  {
    id: 'jupiter',
    name: 'Юпітер',
    category: 'planets',
    sizeArcmin: 0.67,
    magnitude: -2.2,
    note: 'Диск ≈ 40″, поруч галілеєві супутники.',
    image: { src: asset('sky/jupiter.webp'), widthArcmin: 0.7, author: 'NASA/JPL/University of Arizona', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Jupiter_by_Cassini-Huygens.jpg' },
  },
  {
    id: 'saturn',
    name: 'Сатурн',
    category: 'planets',
    sizeArcmin: 0.67,
    magnitude: 0.6,
    note: 'Кільця ≈ 40″, диск ≈ 18″.',
    image: { src: asset('sky/saturn.webp'), widthArcmin: 0.7, author: 'NASA / Kevin Gill', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Natural_color_global_view_of_Saturn_and_its_rings.jpg' },
  },
  {
    id: 'm31',
    name: 'M31 Андромеда',
    category: 'deepsky',
    sizeArcmin: 190,
    magnitude: 3.4,
    surfaceBrightness: 13.3,
    note: 'Галактика, 190′ × 60′.',
    image: { src: asset('sky/m31.webp'), widthArcmin: 180, author: 'Adam Evans', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Andromeda_Galaxy_(with_h-alpha).jpg' },
  },
  {
    id: 'm42',
    name: 'M42 Оріон',
    category: 'deepsky',
    sizeArcmin: 65,
    magnitude: 4,
    surfaceBrightness: 11.1,
    note: 'Емісійна туманність, ≈ 65′.',
    image: { src: asset('sky/m42.webp'), widthArcmin: 30, author: 'NASA, ESA, M. Robberto (STScI/ESA) and the HST Orion Treasury Project Team', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg' },
  },
  {
    id: 'm13',
    name: 'M13 Геркулес',
    category: 'deepsky',
    sizeArcmin: 20,
    magnitude: 5.8,
    surfaceBrightness: 12,
    note: 'Кулясте скупчення, ≈ 20′.',
    image: { src: asset('sky/m13.webp'), widthArcmin: 3.3, author: 'NASA, STScI, WikiSky', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Messier_13_Hubble_WikiSky.jpg' },
  },
  {
    id: 'm45',
    name: 'M45 Плеяди',
    category: 'deepsky',
    sizeArcmin: 110,
    magnitude: 1.6,
    surfaceBrightness: 11.6,
    note: 'Розсіяне скупчення з відбивною туманністю, ≈ 110′ — потрібне широке поле.',
    image: { src: asset('sky/m45.webp'), widthArcmin: 82, author: 'NASA, ESA, AURA/Caltech, Palomar Observatory', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Pleiades_large.jpg' },
  },
  {
    id: 'dc',
    name: 'Подвійне скупчення',
    category: 'deepsky',
    sizeArcmin: 90,
    magnitude: 3.7,
    surfaceBrightness: 12.7,
    note: 'h і χ Персея, два скупчення за 30′ одне від одного.',
    image: { src: asset('sky/dc.webp'), widthArcmin: 200, author: 'Stephen Rahn', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0', page: 'https://commons.wikimedia.org/wiki/File:Double_Cluster_in_Perseus_(49571872261).jpg' },
  },
  {
    id: 'm57',
    name: 'M57 Кільце',
    category: 'deepsky',
    sizeArcmin: 1.4,
    magnitude: 8.8,
    surfaceBrightness: 9,
    note: 'Планетарна туманність, ≈ 86″ × 62″ — потрібне велике збільшення.',
    image: { src: asset('sky/m57.webp'), widthArcmin: 2.3, author: 'The Hubble Heritage Team (AURA/STScI/NASA)', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:M57_The_Ring_Nebula.JPG' },
  },
]

export const getSkyObject = (id: SkyObjectId): SkyObject =>
  SKY_OBJECTS.find((o) => o.id === id) ?? SKY_OBJECTS[0]
