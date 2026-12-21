import { useId, useState } from 'react'
import { GLOSSARY } from '../data/glossary'
import { currentLang } from '../i18n/translate'
import { useT } from '../i18n/context'

/** All terms explained by the «i» icons, with a search box. */
export function GlossaryList() {
  const t = useT()
  const [query, setQuery] = useState('')
  const id = useId()
  const q = query.trim().toLowerCase()
  const terms = Object.entries(GLOSSARY)
    .filter(([, term]) => !q || t(term.title).toLowerCase().includes(q) || t(term.text).toLowerCase().includes(q))
    .sort(([, a], [, b]) => t(a.title).localeCompare(t(b.title), currentLang()))

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm text-slate-300">
          {t('Пошук за терміном')}
        </label>
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Наприклад: апертура')}
          className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
        />
      </div>
      {terms.length === 0 ? (
        <p className="text-sm text-slate-400">{t('Нічого не знайдено.')}</p>
      ) : (
        <dl className="space-y-3">
          {terms.map(([key, term]) => (
            <div key={key} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <dt className="font-medium text-slate-100">{t(term.title)}</dt>
              <dd className="mt-1 text-sm text-slate-300">{t(term.text)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
