export type Lang = 'uk' | 'en'

let current: Lang = 'uk'
/** English dictionary; loaded on demand so Ukrainian users do not download it. */
let english: Record<string, string> | null = null

export const setEnglish = (dict: Record<string, string>) => {
  english = dict
}

export const hasEnglish = () => english !== null

export const setCurrentLang = (lang: Lang) => {
  current = lang
}

export const currentLang = () => current

/**
 * Translates a Ukrainian source string. Ukrainian is the key, so untranslated text falls back
 * to itself; `{name}` placeholders are filled from vars.
 */
export function tr(uk: string, vars?: Record<string, string | number>): string {
  const text = current === 'en' ? (english?.[uk] ?? uk) : uk
  return vars ? text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`)) : text
}

/** Marks a string in a module-level constant for translation; translate it with t() where it is shown. */
export const msg = (uk: string) => uk

/** Locale for number and date formatting. */
export const currentLocale = () => (current === 'en' ? 'en-GB' : 'uk-UA')
