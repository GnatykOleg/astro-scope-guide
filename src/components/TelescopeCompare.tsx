import { useId, useState } from 'react'
import { PRICES } from '../data/prices'
import { DESIGN_LABELS, TELESCOPES, type Telescope } from '../data/telescopes'
import { focalRatio } from '../lib/optics'

interface Row {
  label: string
  value: (t: Telescope) => number
  show: (t: Telescope) => string
  /** Which direction is better; omitted for neutral rows */
  better?: 'high' | 'low'
}

const price = (t: Telescope) => PRICES[t.id]

const ROWS: Row[] = [
  { label: 'Апертура', value: (t) => t.aperture, show: (t) => `${t.aperture} мм`, better: 'high' },
  { label: 'Фокус', value: (t) => t.focalLength, show: (t) => `${t.focalLength} мм` },
  { label: 'Світлосила', value: (t) => focalRatio({ ...t, barlow: 1 }), show: (t) => `f/${focalRatio({ ...t, barlow: 1 }).toFixed(1)}` },
  { label: 'Збирає світла', value: (t) => t.aperture ** 2, show: (t) => `${((t.aperture / 70) ** 2).toFixed(1)}× від 70 мм`, better: 'high' },
  { label: 'Вага з монтуванням', value: (t) => t.weightKg, show: (t) => `${t.weightKg} кг`, better: 'low' },
  { label: 'Довжина труби', value: (t) => t.lengthCm, show: (t) => `${t.lengthCm} см`, better: 'low' },
  { label: 'Портативність', value: (t) => t.ratings.portability, show: (t) => `${t.ratings.portability} / 5`, better: 'high' },
  { label: 'Глибокий космос', value: (t) => t.ratings.deepSky, show: (t) => `${t.ratings.deepSky} / 5`, better: 'high' },
  { label: 'Місяць і планети', value: (t) => t.ratings.planetary, show: (t) => `${t.ratings.planetary} / 5`, better: 'high' },
  { label: 'Простота (без юстування)', value: (t) => t.ratings.ease, show: (t) => `${t.ratings.ease} / 5`, better: 'high' },
  { label: 'Орієнтовна ціна', value: (t) => price(t).from, show: (t) => `$${price(t).from}–${price(t).to}`, better: 'low' },
]

/** Side-by-side table of any two catalog telescopes; the better value of each row is highlighted. */
export function TelescopeCompare({ initial }: { initial: [string, string] }) {
  const [ids, setIds] = useState<[string, string]>(initial)
  const base = useId()
  const [a, b] = ids.map((id) => TELESCOPES.find((t) => t.id === id) ?? TELESCOPES[0])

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
        Порівняти два телескопи
      </h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[0, 1].map((slot) => (
          <div key={slot}>
            <label htmlFor={`${base}-${slot}`} className="mb-1.5 block text-sm text-slate-300">
              Телескоп {slot + 1}
            </label>
            <select id={`${base}-${slot}`} value={ids[slot]} onChange={pick(slot as 0 | 1)} className={select}>
              {TELESCOPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Порівняння характеристик двох телескопів</caption>
          <thead>
            <tr className="text-left text-slate-400">
              <th scope="col" className="py-2 pr-3 font-normal">Характеристика</th>
              <th scope="col" className="py-2 pr-3 font-medium text-slate-200">{a.name}</th>
              <th scope="col" className="py-2 font-medium text-slate-200">{b.name}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            <tr>
              <th scope="row" className="py-2 pr-3 text-left font-normal text-slate-400">Тип</th>
              <td className="py-2 pr-3 text-slate-200">{DESIGN_LABELS[a.design]}</td>
              <td className="py-2 text-slate-200">{DESIGN_LABELS[b.design]}</td>
            </tr>
            {ROWS.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="py-2 pr-3 text-left font-normal text-slate-400">{row.label}</th>
                <td className={`py-2 pr-3 font-mono ${cell(row, a, b)}`}>{row.show(a)}</td>
                <td className={`py-2 font-mono ${cell(row, b, a)}`}>{row.show(b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-400">Зеленим позначено кращий показник у рядку. Ціни орієнтовні, див. вище.</p>
    </section>
  )
}
