import { createContext, useContext } from 'react'
import { tr, type Lang } from './translate'

export interface LanguageContext {
  lang: Lang
  setLang: (lang: Lang) => void
  t: typeof tr
}

export const Context = createContext<LanguageContext>({ lang: 'uk', setLang: () => {}, t: tr })

/** Translation function; components that call it re-render when the language changes. */
export const useT = () => useContext(Context).t

export const useLang = () => {
  const { lang, setLang } = useContext(Context)
  return { lang, setLang }
}
