import { useId, useState } from 'react'
import { PRICES } from '../data/prices'
import { DESIGN_LABELS, TELESCOPES, type Telescope } from '../data/telescopes'
import { msg, tr } from '../i18n/translate'
import { focalRatio } from '../lib/optics'
import { useT } from '../i18n/context'

interface Row {
  label: string
  value: (tel: Telescope) => number
  show: (tel: Telescope) => string
  /** Which direction is better; omitted for neutral rows */
  better?: 'high' | 'low'
}

const price = (tel: Telescope) => PRICES[tel.id]

const ROWS: Row[] = [
  { label: msg('Апертура'), value: (tel) => tel.aperture, show: (tel) => `${tel.aperture} ${tr('мм')}`, better: 'high' },
  { label: msg('Фокус'), value: (tel) => tel.focalLength, show: (tel) => `${tel.focalLength} ${tr('мм')}` },
  { label: msg('Світлосила'), value: (tel) => focalRatio({ ...tel, barlow: 1 }), show: (tel) => `f/${focalRatio({ ...tel, barlow: 1 }).toFixed(1)}` },
  { label: msg('Збирає світла'), value: (tel) => tel.aperture ** 2, show: (tel) => tr('{x}× від 70 мм', { x: ((tel.aperture / 70) ** 2).toFixed(1) }), better: 'high' },
  { label: msg('Вага з монтуванням'), value: (tel) => tel.weightKg, show: (tel) => `${tel.weightKg} ${tr('кг')}`, better: 'low' },
  { label: msg('Довжина труби'), value: (tel) => tel.lengthCm, show: (tel) => `${tel.lengthCm} ${tr('см')}`, better: 'low' },
  { label: msg('Портативність'), value: (tel) => tel.ratings.portability, show: (tel) => `${tel.ratings.portability} / 5`, better: 'high' },
  { label: msg('Глибокий космос'), value: (tel) => tel.ratings.deepSky, show: (tel) => `${tel.ratings.deepSky} / 5`, better: 'high' },
  { label: msg('Місяць і планети'), value: (tel) => tel.ratings.planetary, show: (tel) => `${tel.ratings.planetary} / 5`, better: 'high' },
  { label: msg('Простота (без юстування)'), value: (tel) => tel.ratings.ease, show: (tel) => `${tel.ratings.ease} / 5`, better: 'high' },
  { label: msg('Орієнтовна ціна'), value: (tel) => price(tel).from, show: (tel) => `$${price(tel).from}–${price(tel).to}`, better: 'low' },
]

/** Side-by-side table of any two catalog telescopes; the better value of each row is highlighted. */
export function TelescopeCompare({ initial }: { initial: [string, string] }) {
  const t = useT()
  const [ids, setIds] = useState<[string, string]>(initial)
  const base = useId()
  const [a, b] = ids.map((id) => TELESCOPES.find((tel) => tel.id === id) ?? TELESCOPES[0])

  const pick = (slot: 0 | 1) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setIds((cur) => (slot === 0 ? [e.target.value, cur[1]] : [cur[0], e.target.value]))

  const select = 'w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-200 focus:border-indigo-400 focus:outline-none'
  const cell = (row: Row, mine: Telescope, other: Telescope) =>
    row.better && row.value(mine) !== row.value(other) && (row.better === 'high' ? row.value(mine) > row.value(other) : row.value(mine) < row.value(other))
      ? 'text-emerald-300'
      : 'text-slate-200'

  return (
    <section aria-labelledby={`${base}-h`} className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
      <h3 id={`${base}-h`} className="text-lg font-semibold">
        {t('Порівняти два телескопи')}
      </h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[0, 1].map((slot) => (
          <div key={slot}>
            <label htmlFor={`${base}-${slot}`} className="mb-1.5 block text-sm text-slate-300">
              {t('Телескоп {n}', { n: slot + 1 })}
            </label>
            <select id={`${base}-${slot}`} value={ids[slot]} onChange={pick(slot as 0 | 1)} className={select}>
              {TELESCOPES.map((tel) => (
                <option key={tel.id} value={tel.id}>
                  {t(tel.name)}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">{t('Порівняння характеристик двох телескопів')}</caption>
          <thead>
            <tr className="text-left text-slate-400">
              <th scope="col" className="py-2 pr-3 font-normal">{t('Характеристика')}</th>
              <th scope="col" className="py-2 pr-3 font-medium text-slate-200">{t(a.name)}</th>
              <th scope="col" className="py-2 font-medium text-slate-200">{t(b.name)}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            <tr>
              <th scope="row" className="py-2 pr-3 text-left font-normal text-slate-400">{t('Тип')}</th>
              <td className="py-2 pr-3 text-slate-200">{t(DESIGN_LABELS[a.design])}</td>
              <td className="py-2 text-slate-200">{t(DESIGN_LABELS[b.design])}</td>
            </tr>
            {ROWS.map((row) => (
              <tr key={t(row.label)}>
                <th scope="row" className="py-2 pr-3 text-left font-normal text-slate-400">{t(row.label)}</th>
                <td className={`py-2 pr-3 font-mono ${cell(row, a, b)}`}>{row.show(a)}</td>
                <td className={`py-2 font-mono ${cell(row, b, a)}`}>{row.show(b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-400">{t('Зеленим позначено кращий показник у рядку. Ціни орієнтовні, див. вище. Оцінки «x / 5» — наша суб’єктивна експертна оцінка, а не вимірювання.')}</p>
    </section>
  )
}
