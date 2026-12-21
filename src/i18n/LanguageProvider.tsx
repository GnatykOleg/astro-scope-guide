import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadLang, saveLang } from '../lib/settingsStorage'
import { Context } from './context'
import { setCurrentLang, tr, type Lang } from './translate'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(loadLang)
  // set before children render so every tr() call in this pass sees the new language
  setCurrentLang(lang)

  useEffect(() => {
    document.documentElement.lang = lang
    saveLang(lang)
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, t: tr }), [lang])
  return <Context.Provider value={value}>{children}</Context.Provider>
}
