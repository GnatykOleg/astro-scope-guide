import { msg } from '../i18n/translate'

export interface Resource {
  name: string
  url: string
  description: string
}

export interface ResourceGroup {
  title: string
  items: Resource[]
}

export const REPO_URL = 'https://github.com/GnatykOleg/astro-scope-guide'
export const ISSUES_URL = `${REPO_URL}/issues/new`

/** Outside tools that complement the app; every link opens in a new tab. */
export const RESOURCE_GROUPS: ResourceGroup[] = [
  {
    title: msg('Погода й небо'),
    items: [
      { name: 'Windy', url: 'https://www.windy.com', description: msg('Інтерактивна карта хмарності, вітру й опадів на кілька днів уперед.') },
      { name: 'Clear Outside', url: 'https://clearoutside.com', description: msg('Погодинний прогноз хмарності, прозорості та сінгу спеціально для астрономів.') },
      { name: 'Meteoblue Seeing', url: 'https://www.meteoblue.com/en/weather/outdoorsports/seeing', description: msg('Прогноз сінгу (стабільності атмосфери) і прозорості неба.') },
      { name: 'Open-Meteo', url: 'https://open-meteo.com', description: msg('Безкоштовні дані прогнозу, з яких застосунок бере хмарність.') },
    ],
  },
  {
    title: msg('Світлове забруднення'),
    items: [
      { name: 'Light Pollution Map', url: 'https://www.lightpollutionmap.info', description: msg('Карта світлового забруднення: за нею можна оцінити клас за шкалою Бортла для вашого місця.') },
      { name: 'Dark Site Finder', url: 'https://darksitefinder.com', description: msg('Пошук темних місць для виїздів за місто.') },
    ],
  },
  {
    title: msg('Карти неба й планування'),
    items: [
      { name: 'Stellarium Web', url: 'https://stellarium-web.org', description: msg('Онлайн-планетарій: показує небо для вашого міста й часу.') },
      { name: 'In-The-Sky.org', url: 'https://in-the-sky.org', description: msg('Календар астрономічних подій, видимість планет і супутників.') },
      { name: 'Heavens-Above', url: 'https://www.heavens-above.com', description: msg('Прольоти МКС, яскравих супутників і Starlink над вашим місцем.') },
    ],
  },
  {
    title: msg('Спільнота й навчання'),
    items: [
      { name: 'Cloudy Nights', url: 'https://www.cloudynights.com', description: msg('Найбільший форум аматорів: огляди телескопів, поради з вибору й юстування.') },
      { name: 'Wikimedia Commons', url: 'https://commons.wikimedia.org', description: msg('Джерело вільних фото, що використані в застосунку.') },
    ],
  },
]

/** Direct links for a place, shown next to the forecast on the tonight page. */
export const windyUrl = (lat: number, lon: number) => `https://www.windy.com/${lat}/${lon}?clouds,${lat},${lon},8`
export const lightPollutionUrl = (lat: number, lon: number) =>
  `https://www.lightpollutionmap.info/#zoom=9&lat=${lat}&lon=${lon}&layers=B0FFFFFFFFFFFFFFFFF`
