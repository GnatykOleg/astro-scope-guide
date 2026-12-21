import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadLang, saveLang } from '../lib/settingsStorage'
import { Context } from './context'
import { loadEnglish } from './loadEnglish'
import { hasEnglish, setCurrentLang, tr, type Lang } from './translate'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang)
  // English is a separate chunk: until it arrives the app is not rendered, so no Ukrainian text flashes
  const [ready, setReady] = useState(() => lang === 'uk' || hasEnglish())
  // set before children render so every tr() call in this pass sees the new language
  setCurrentLang(lang)

  useEffect(() => {
    if (ready) return
    let alive = true
    loadEnglish().then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [ready])

  useEffect(() => {
    document.documentElement.lang = lang
    saveLang(lang)
  }, [lang])

  // switching to English waits for the dictionary so the whole page changes at once
  const setLang = useCallback((next: Lang) => {
    if (next === 'en' && !hasEnglish()) loadEnglish().then(() => setLangState('en'))
    else setLangState(next)
  }, [])

  const value = useMemo(() => ({ lang, setLang, t: tr }), [lang, setLang])
  return <Context.Provider value={value}>{ready ? children : null}</Context.Provider>
}
