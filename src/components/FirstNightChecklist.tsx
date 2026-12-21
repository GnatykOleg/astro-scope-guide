import { msg } from '../i18n/translate'
import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { loadChecklist, saveChecklist } from '../lib/settingsStorage'
import { useT } from '../i18n/context'

const GROUPS = [
  {
    title: msg('Перед виходом'),
    items: [
      ['clothes', msg('Тепло вдягнутися: уночі навіть улітку мерзнуть ноги й руки')],
      ['cool', msg('Винести телескоп надвір за 30–40 хвилин до початку, щоб оптика охолола')],
      ['batteries', msg('Перевірити батареї в моторчику, пульті й червоному ліхтарику')],
      ['weather', msg('Подивитися хмарність і сінг у прогнозі: ясне небо ще не означає спокійне повітря')],
    ],
  },
  {
    title: msg('Налаштування'),
    items: [
      ['stable', msg('Поставити штатив на тверду рівну поверхню, а не на балконну плитку, що вібрує')],
      ['finder', msg('Вдень навести шукач на далекий предмет (антена, дерево) і скоригувати його центр')],
      ['eyepiece', msg('Почати з окуляра 20–25 мм: поле ширше, об’єкт легше знайти')],
      ['red', msg('Користуватися червоним світлом: біле руйнує темнову адаптацію')],
    ],
  },
  {
    title: msg('Під час спостережень'),
    items: [
      ['moon', msg('Першим навести Місяць: він яскравий і допомагає навчитися фокусувати')],
      ['adapt', msg('Дати очам 20 хвилин адаптуватися, перш ніж шукати слабкі об’єкти')],
      ['planet', msg('На планетах збільшувати поступово: більше збільшення не завжди краще')],
      ['notes', msg('Занотовувати побачене: за кілька ночей помітно, як росте досвід')],
    ],
  },
] as const

const ALL_IDS = GROUPS.flatMap((g) => g.items.map(([id]) => id))

/** Checklist for the first observing night; ticks are remembered in this browser. */
export function FirstNightChecklist() {
  const t = useT()
  const [done, setDone] = useState<string[]>(loadChecklist)

  const update = (next: string[]) => {
    setDone(next)
    saveChecklist(next)
  }
  const toggle = (id: string) => update(done.includes(id) ? done.filter((x) => x !== id) : [...done, id])
  const count = ALL_IDS.filter((id) => done.includes(id)).length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-slate-300">
          {t('Виконано: {count} з {total}', { count, total: ALL_IDS.length })}
        </p>
        <button
          type="button"
          onClick={() => update([])}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-slate-400 hover:text-slate-200"
        >
          <RotateCcw className="size-4" />
          {t('Скинути')}
        </button>
      </div>
      {GROUPS.map((g) => (
        <fieldset key={t(g.title)} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <legend className="px-1 text-sm font-medium text-slate-200">{t(g.title)}</legend>
          <ul className="space-y-2">
            {g.items.map(([id, text]) => (
              <li key={id}>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-300">
                  <input type="checkbox" checked={done.includes(id)} onChange={() => toggle(id)} className="mt-0.5 size-4 accent-indigo-500" />
                  <span className={done.includes(id) ? 'text-slate-400 line-through' : ''}>{t(text)}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
    </div>
  )
}
