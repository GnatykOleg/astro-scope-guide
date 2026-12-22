import { asset } from '../lib/asset'
import type { TelescopeDesign } from './telescopes'

export interface TelescopePhoto {
  src: string
  alt: string
  /** Short caption under the photo */
  caption: string
  /** Author; null when not stated (public domain or unknown) */
  author: string | null
  license: string
  licenseUrl: string | null
  page: string
}

/** Small preview of a photo (96 px), used for the gallery buttons. */
export const thumbOf = (src: string) => src.replace('telescopes/', 'telescopes/thumbs/')

const BY_SA_4 = 'https://creativecommons.org/licenses/by-sa/4.0'
const BY_SA_3 = 'https://creativecommons.org/licenses/by-sa/3.0'

/**
 * Photos from Wikimedia Commons, free licenses only; the credit is shown in the UI.
 * The first photo of each design is its primary picture.
 */
export const TELESCOPE_PHOTOS: Record<TelescopeDesign, TelescopePhoto[]> = {
  refractor: [
    {
      src: asset('telescopes/refractor.webp'),
      alt: 'Рефрактор на екваторіальній монтировці',
      caption: 'Початковий рефрактор на екваторіальній монтировці',
      author: 'Peterye2005',
      license: 'CC BY-SA 4.0',
      licenseUrl: BY_SA_4,
      page: 'https://commons.wikimedia.org/wiki/File:Celestron_Powerseeker_80eq_telescope.JPG',
    },
    {
      src: asset('telescopes/refractor-2.webp'),
      alt: 'Апохроматичний рефрактор 90 мм на монтировці NEQ6',
      caption: 'Апохромат 90 мм на важкій екваторіальній монтировці',
      author: 'Gustaaf Prins',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
      page: 'https://commons.wikimedia.org/wiki/File:90mm_Apochromatic_Refractor_on_NEQ6_Pro_German_Equatorial_mount.jpg',
    },
    {
      src: asset('telescopes/refractor-3.webp'),
      alt: 'Компактний рефрактор на азимутальній монтировці',
      caption: 'Малий рефрактор на легкому штативі',
      author: 'Kosebamse',
      license: 'CC BY-SA 3.0',
      licenseUrl: BY_SA_3,
      page: 'https://commons.wikimedia.org/wiki/File:SmallAltAzMount.jpg',
    },
  ],
  newtonian: [
    {
      src: asset('telescopes/newtonian.webp'),
      alt: 'Рефлектор Ньютона 150/750 на екваторіальному монтуванні',
      caption: 'Рефлектор 150/750 на екваторіальному монтуванні',
      author: null,
      license: 'Public domain',
      licenseUrl: null,
      page: 'https://commons.wikimedia.org/wiki/File:Newton_150-750_Celestron.jpg',
    },
    {
      src: asset('telescopes/newtonian-2.webp'),
      alt: 'Рефлектор Ньютона 4,5 дюйма на дерев’яному штативі',
      caption: 'Рефлектор 4,5″ (114 мм) на штативі',
      author: 'Frankee 67',
      license: 'CC BY-SA 3.0',
      licenseUrl: BY_SA_3,
      page: 'https://commons.wikimedia.org/wiki/File:Newton-Reflektor_4.5_inch.jpg',
    },
    {
      src: asset('telescopes/newtonian-3.webp'),
      alt: 'Саморобний рефлектор Ньютона 150 мм на синій опорі',
      caption: 'Саморобний рефлектор 150 мм на простій опорі',
      author: 'Gil-Estel',
      license: 'CC BY 2.5',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.5',
      page: 'https://commons.wikimedia.org/wiki/File:150mm_Texereau_telescope_n1.jpg',
    },
  ],
  dobsonian: [
    {
      src: asset('telescopes/dobsonian.webp'),
      alt: 'Настільний Добсон',
      caption: 'Компактний настільний Добсон 114 мм',
      author: 'Morn',
      license: 'CC BY-SA 4.0',
      licenseUrl: BY_SA_4,
      page: 'https://commons.wikimedia.org/wiki/File:Meade_LightBridge_Mini_114.jpg',
    },
    {
      src: asset('telescopes/dobsonian-2.webp'),
      alt: 'Добсон 114/910 на терасі',
      caption: 'Добсон 114/910 на простій азимутальній основі',
      author: 'Ante Perkovic',
      license: 'CC BY-SA 3.0',
      licenseUrl: BY_SA_3,
      page: 'https://commons.wikimedia.org/wiki/File:Dobsonian,_d%3D114mm_f%3D910mm,_Nebo_na_poklon_(1).jpg',
    },
    {
      src: asset('telescopes/dobsonian-3.webp'),
      alt: 'Великий Добсон з відкритою фермою на траві',
      caption: 'Великий Добсон із ферменною трубою',
      author: 'James Stewart 669',
      license: 'Public domain',
      licenseUrl: null,
      page: 'https://commons.wikimedia.org/wiki/File:Dobsonian_telescope.jpg',
    },
    {
      src: asset('telescopes/dobsonian-4.webp'),
      alt: 'Добсон 20 дюймів із чохлом від розсіяного світла',
      caption: 'Добсон 20″ (для масштабу: це вже майже обсерваторія)',
      author: 'NathanScientific',
      license: 'CC0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0',
      page: 'https://commons.wikimedia.org/wiki/File:20%22_Obsession.jpg',
    },
    {
      src: asset('telescopes/dobsonian-5.webp'),
      alt: 'Добсон 16 дюймів із ферменною трубою на колесах',
      caption: 'Добсон 16″: ферменна труба й колеса для перенесення',
      author: 'Rob Teeter',
      license: 'CC BY-SA 4.0',
      licenseUrl: BY_SA_4,
      page: 'https://commons.wikimedia.org/wiki/File:Teeter_16_inch_telescope.jpeg',
    },
    {
      src: asset('telescopes/dobsonian-6.webp'),
      alt: 'Розбірний ферменний Добсон на килимку в пустелі',
      caption: 'Розбірний ферменний Добсон у польових умовах',
      author: 'Andrew Cooper',
      license: 'CC BY-SA 3.0',
      licenseUrl: BY_SA_3,
      page: 'https://commons.wikimedia.org/wiki/File:Dobsonian45cm.jpg',
    },
  ],
  maksutov: [
    {
      src: asset('telescopes/maksutov.webp'),
      alt: 'Максутов-Кассегрен на вилчастій монтировці',
      caption: 'Компактний Максутов 90 мм на вилчастій монтировці',
      author: null,
      license: 'CC BY-SA 4.0',
      licenseUrl: BY_SA_4,
      page: 'https://commons.wikimedia.org/wiki/File:Meade_ETX_90.jpg',
    },
    {
      src: asset('telescopes/maksutov-2.webp'),
      alt: 'Максутов-Кассегрен 150 мм, вид спереду',
      caption: 'Максутов 150 мм: видно корекційний меніск і вторинне дзеркало',
      author: 'Halfblue',
      license: 'CC BY-SA 3.0',
      licenseUrl: BY_SA_3,
      page: 'https://commons.wikimedia.org/wiki/File:Maksutov_150mm.jpg',
    },
    {
      src: asset('telescopes/maksutov-3.webp'),
      alt: 'Максутов-Кассегрен Intes M703 на екваторіальній монтировці',
      caption: 'Максутов 180 мм (Intes M703) на екваторіальній монтировці',
      author: 'Marie-Lan Nguyen (Jastrow)',
      license: 'CC BY 2.5',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.5',
      page: 'https://commons.wikimedia.org/wiki/File:Maksutov-Cassegrain_Intes_M703_mounted.jpg',
    },
    {
      src: asset('telescopes/maksutov-4.webp'),
      alt: 'Максутов Questar на столику біля валізи з аксесуарами',
      caption: 'Класичний Questar 3,5″ — компактний Максутов-Кассегрен',
      author: 'Hmaag',
      license: 'CC BY-SA 3.0',
      licenseUrl: BY_SA_3,
      page: 'https://commons.wikimedia.org/wiki/File:Questar.JPG',
    },
    {
      src: asset('telescopes/maksutov-5.webp'),
      alt: 'Максутов МТО-11СА на штативі',
      caption: 'Максутов 110 мм (МТО-11СА) на штативі',
      author: 'Sönke Kraft aka Arnulf zu Linden',
      license: 'CC BY-SA 3.0',
      licenseUrl: BY_SA_3,
      page: 'https://commons.wikimedia.org/wiki/File:MC_MTO-11CA_astronomical_telescope.jpg',
    },
  ],
  sct: [
    {
      src: asset('telescopes/sct.webp'),
      alt: 'Шмідт-Кассегрен 8 дюймів на вилчастій монтировці у саду',
      caption: 'Шмідт-Кассегрен 8″ на вилчастій монтировці',
      author: 'Opoterser',
      license: 'CC BY 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
      page: 'https://commons.wikimedia.org/wiki/File:C8_smaller.jpg',
    },
    {
      src: asset('telescopes/sct-2.webp'),
      alt: 'Шмідт-Кассегрен із автонаведенням на екваторіальній монтировці в полі',
      caption: 'Шмідт-Кассегрен з автонаведенням на екваторіальній монтировці',
      author: 'Kapege.de',
      license: 'CC BY-SA 3.0',
      licenseUrl: BY_SA_3,
      page: 'https://commons.wikimedia.org/wiki/File:Goto-teleskop.jpg',
    },
  ],
}
