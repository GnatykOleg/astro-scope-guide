import { useId, useState } from 'react'
import { GLOSSARY, GLOSSARY_CATEGORIES, type GlossaryCategory } from '../data/glossary'
import { currentLang } from '../i18n/translate'
import { useT } from '../i18n/context'

const chip = (active: boolean) =>
  `rounded-full border px-3 py-1 text-sm transition focus-visible:outline-2 focus-visible:outline-indigo-300 ${active ? 'border-indigo-400 bg-indigo-500/15 text-indigo-100' : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'}`

/** All terms explained by the «i» icons: category filter, alphabetical index and a search box. */
export function GlossaryList() {
  const t = useT()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<GlossaryCategory | 'all'>('all')
  const id = useId()
  const q = query.trim().toLowerCase()
  const terms = Object.entries(GLOSSARY)
    .filter(([, term]) => category === 'all' || term.category === category)
    .filter(([, term]) => !q || t(term.title).toLowerCase().includes(q) || t(term.text).toLowerCase().includes(q))
    .sort(([, a], [, b]) => t(a.title).localeCompare(t(b.title), currentLang()))

  const groups = new Map<string, typeof terms>()
  for (const entry of terms) {
    const letter = t(entry[1].title).charAt(0).toLocaleUpperCase(currentLang())
    groups.set(letter, [...(groups.get(letter) ?? []), entry])
  }

  const jump = (letter: string) =>
    document.getElementById(`${id}-letter-${letter}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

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

      <div role="group" aria-label={t('Категорії термінів')} className="flex flex-wrap gap-1.5">
        <button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')} className={chip(category === 'all')}>
          {t('Усі')}
        </button>
        {GLOSSARY_CATEGORIES.map((c) => (
          <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)} className={chip(category === c.id)}>
            {t(c.label)}
          </button>
        ))}
      </div>

      {groups.size > 0 && (
        <nav aria-label={t('Алфавітний покажчик')} className="flex flex-wrap gap-1">
          {[...groups.keys()].map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => jump(letter)}
              className="size-8 rounded-md border border-slate-700 text-sm text-slate-300 transition hover:border-indigo-400 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-indigo-300"
            >
              {letter}
            </button>
          ))}
        </nav>
      )}

      {terms.length === 0 ? (
        <p className="text-sm text-slate-400">{t('Нічого не знайдено.')}</p>
      ) : (
        <div className="space-y-5">
          {[...groups].map(([letter, entries]) => (
            <section key={letter} id={`${id}-letter-${letter}`} aria-label={letter} className="scroll-mt-2">
              <h3 aria-hidden className="mb-2 text-sm font-semibold text-indigo-300">
                {letter}
              </h3>
              <dl className="space-y-3">
                {entries.map(([key, term]) => (
                  <div key={key} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                    <dt className="font-medium text-slate-100">{t(term.title)}</dt>
                    <dd className="mt-1 text-sm text-slate-300">{t(term.text)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
