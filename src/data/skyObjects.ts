import { asset } from '../lib/asset'
export type ObjectCategory = 'stars' | 'planets' | 'deepsky'

export type SkyObjectId = 'starfield' | 'moon' | 'jupiter' | 'saturn' | 'm31' | 'm42' | 'm13'

export interface SkyImage {
  src: string
  /** Кутова ширина знімка, кутові мінути (задає масштаб у полі зору) */
  widthArcmin: number
  author: string
  license: string
  licenseUrl: string | null
  /** Сторінка файлу на Wikimedia Commons */
  page: string
}

export interface SkyObject {
  id: SkyObjectId
  name: string
  category: ObjectCategory
  /** Кутовий розмір найбільшого виміру, кутові мінути */
  sizeArcmin: number
  /** Інтегральна видима зоряна величина */
  magnitude: number
  /** Середня поверхнева яскравість, m на кв. кутову мінуту (лише протяжні об’єкти) */
  surfaceBrightness?: number
  note: string
  /** Реальний знімок; масштабується за кутовим розміром */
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
    image: { src: asset('sky/moon.jpg'), widthArcmin: 31, author: 'Gregory H. Revera', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg' },
  },
  {
    id: 'jupiter',
    name: 'Юпітер',
    category: 'planets',
    sizeArcmin: 0.67,
    magnitude: -2.2,
    note: 'Диск ≈ 40″, поруч галілеєві супутники.',
    image: { src: asset('sky/jupiter.jpg'), widthArcmin: 0.7, author: 'NASA/JPL/University of Arizona', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Jupiter_by_Cassini-Huygens.jpg' },
  },
  {
    id: 'saturn',
    name: 'Сатурн',
    category: 'planets',
    sizeArcmin: 0.67,
    magnitude: 0.6,
    note: 'Кільця ≈ 40″, диск ≈ 18″.',
    image: { src: asset('sky/saturn.jpg'), widthArcmin: 0.7, author: 'NASA / Kevin Gill', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Natural_color_global_view_of_Saturn_and_its_rings.jpg' },
  },
  {
    id: 'm31',
    name: 'M31 Андромеда',
    category: 'deepsky',
    sizeArcmin: 190,
    magnitude: 3.4,
    surfaceBrightness: 13.3,
    note: 'Галактика, 190′ × 60′.',
    image: { src: asset('sky/m31.jpg'), widthArcmin: 285, author: 'Adam Evans', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Andromeda_Galaxy_(with_h-alpha).jpg' },
  },
  {
    id: 'm42',
    name: 'M42 Оріон',
    category: 'deepsky',
    sizeArcmin: 65,
    magnitude: 4,
    surfaceBrightness: 11.1,
    note: 'Емісійна туманність, ≈ 65′.',
    image: { src: asset('sky/m42.jpg'), widthArcmin: 15, author: 'NASA, ESA, M. Robberto (STScI/ESA) and the HST Orion Treasury Project Team', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg' },
  },
  {
    id: 'm13',
    name: 'M13 Геркулес',
    category: 'deepsky',
    sizeArcmin: 20,
    magnitude: 5.8,
    surfaceBrightness: 12,
    note: 'Кулясте скупчення, ≈ 20′.',
    image: { src: asset('sky/m13.jpg'), widthArcmin: 3.3, author: 'NASA, STScI, WikiSky', license: 'Public domain', licenseUrl: null, page: 'https://commons.wikimedia.org/wiki/File:Messier_13_Hubble_WikiSky.jpg' },
  },
]

export const getSkyObject = (id: SkyObjectId): SkyObject =>
  SKY_OBJECTS.find((o) => o.id === id) ?? SKY_OBJECTS[0]
