export interface City {
  name: string
  lat: number
  lon: number
  /** IANA time zone, used to show local times */
  tz: string
  /** Approximate Bortle class in the city center; the sky is darker 2-4 classes outside the city */
  bortle: number
}

export const CITIES: City[] = [
  { name: 'Київ', lat: 50.45, lon: 30.52, tz: 'Europe/Kyiv', bortle: 8 },
  { name: 'Харків', lat: 49.99, lon: 36.23, tz: 'Europe/Kyiv', bortle: 8 },
  { name: 'Одеса', lat: 46.48, lon: 30.73, tz: 'Europe/Kyiv', bortle: 8 },
  { name: 'Дніпро', lat: 48.46, lon: 35.05, tz: 'Europe/Kyiv', bortle: 8 },
  { name: 'Запоріжжя', lat: 47.84, lon: 35.14, tz: 'Europe/Kyiv', bortle: 8 },
  { name: 'Львів', lat: 49.84, lon: 24.03, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Кривий Ріг', lat: 47.91, lon: 33.39, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Миколаїв', lat: 46.97, lon: 32.0, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Вінниця', lat: 49.23, lon: 28.47, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Херсон', lat: 46.64, lon: 32.62, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Полтава', lat: 49.59, lon: 34.55, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Чернігів', lat: 51.49, lon: 31.29, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Черкаси', lat: 49.44, lon: 32.06, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Суми', lat: 50.91, lon: 34.8, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Житомир', lat: 50.25, lon: 28.66, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Хмельницький', lat: 49.42, lon: 26.99, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Рівне', lat: 50.62, lon: 26.25, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Івано-Франківськ', lat: 48.92, lon: 24.71, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Тернопіль', lat: 49.55, lon: 25.59, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Кропивницький', lat: 48.51, lon: 32.26, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Чернівці', lat: 48.29, lon: 25.94, tz: 'Europe/Kyiv', bortle: 7 },
  { name: 'Луцьк', lat: 50.75, lon: 25.34, tz: 'Europe/Kyiv', bortle: 6 },
  { name: 'Ужгород', lat: 48.62, lon: 22.29, tz: 'Europe/Kyiv', bortle: 6 },
  { name: 'Варшава', lat: 52.23, lon: 21.01, tz: 'Europe/Warsaw', bortle: 8 },
  { name: 'Берлін', lat: 52.52, lon: 13.4, tz: 'Europe/Berlin', bortle: 8 },
  { name: 'Прага', lat: 50.08, lon: 14.43, tz: 'Europe/Prague', bortle: 8 },
  { name: 'Лондон', lat: 51.51, lon: -0.13, tz: 'Europe/London', bortle: 8 },
]

export const getCity = (name: string): City => CITIES.find((c) => c.name === name) ?? CITIES[0]
