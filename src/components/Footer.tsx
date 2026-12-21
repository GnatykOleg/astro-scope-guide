import { useState } from 'react'
import { useT } from '../i18n/context'

const REPO_URL = 'https://github.com/GnatykOleg/astro-scope-guide'
const link = 'underline-offset-2 hover:text-slate-200 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-300'

/** Site footer; the year follows the clock, so it never needs editing. */
export function Footer() {
  const t = useT()
  const [year] = useState(() => new Date().getFullYear())
  return (
    <footer className="mt-auto w-full pt-10">
      <div className="mx-auto max-w-3xl space-y-2 border-t border-slate-800 py-6 text-center text-xs text-slate-400">
        <nav aria-label={t('Нижнє меню')} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <a href="#/sources" className={link}>
            {t('Джерела й ліцензії')}
          </a>
          <a href="#/learn" className={link}>
            {t('Довідник')}
          </a>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={link}>
            GitHub
          </a>
        </nav>
        <p>{t('Розрахунки орієнтовні й не замінюють інструкцію до телескопа. Усі ваші налаштування зберігаються лише в цьому браузері.')}</p>
        <p>© {year} astro-scope-guide</p>
      </div>
    </footer>
  )
}
