import { useMemo, useState } from 'react'
import { Moon } from 'lucide-react'
import { CITIES, getCity } from '../data/cities'
import { getSkyObject } from '../data/skyObjects'
import type { SimulatorSettings } from '../lib/optics'
import { tonightReport, type TonightEntry } from '../lib/tonight'

const VERDICT_TEXT: Record<TonightEntry['verdict'], string> = {
  good: 'Добре видно',
  low: 'Низько над горизонтом',
  never: 'Не піднімається достатньо',
}

const VERDICT_STYLE: Record<TonightEntry['verdict'], string> = {
  good: 'text-emerald-300',
  low: 'text-amber-300',
  never: 'text-slate-400',
}

const todayIso = () => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

interface Props {
  onOpenInSimulator: (patch: Partial<SimulatorSettings>) => void
}

/** What is worth pointing a telescope at on a given evening, from real ephemerides. */
export function TonightPage({ onOpenInSimulator }: Props) {
  const [cityName, setCityName] = useState('Київ')
  const [date, setDate] = useState(todayIso)
  const city = getCity(cityName)

  const report = useMemo(() => (date ? tonightReport(date, city.lat, city.lon) : null), [date, city])
  const time = new Intl.DateTimeFormat('uk-UA', { hour: '2-digit', minute: '2-digit', timeZone: city.tz })

  const field =
    'w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-200 focus:border-indigo-400 focus:outline-none'

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Що видно сьогодні</h2>
        <p className="mt-1 text-sm text-slate-400">
          Обирайте місто й дату: покажемо, які об’єкти цього вечора високо над горизонтом, коли найкраще їх дивитися і як
          заважає Місяць.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 text-sm text-slate-300">
          <label htmlFor="tonight-city">Місто</label>
          <select id="tonight-city" value={cityName} onChange={(e) => setCityName(e.target.value)} className={field}>
            {CITIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5 text-sm text-slate-300">
          <label htmlFor="tonight-date">Дата</label>
          <input id="tonight-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
        </div>
      </div>

      {report && (
        <>
          <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">
            <Moon className="mt-0.5 size-5 shrink-0 text-indigo-300" />
            <div>
              Місяць: {Math.round(report.moonAge)} доба, освітлено {Math.round(report.moonIllumination * 100)}%.
              {report.moonIllumination > 0.5 && ' Яскравий Місяць засвічує слабкі туманності й галактики.'}
              {!report.fullDark && <div className="mt-1 text-amber-300">У цей час року повністю темного неба немає — триває сутінкове світіння.</div>}
              <div className="mt-1 text-xs text-slate-400">
                Бортл центру міста ≈ {city.bortle}; за містом небо темніше на 2–4 класи. Час локальний для міста.
              </div>
            </div>
          </div>

          <ul className="space-y-2">
            {report.entries.map((e) => {
              const obj = getSkyObject(e.id)
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-800 bg-slate-900/40 p-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{obj.name}</div>
                    <div className={`text-sm ${VERDICT_STYLE[e.verdict]}`}>
                      {VERDICT_TEXT[e.verdict]}
                      {e.moonWash && e.verdict !== 'never' && ' · заважає Місяць'}
                    </div>
                  </div>
                  <div className="text-right font-mono text-sm text-slate-300">
                    {e.verdict === 'never' ? `макс. ${Math.round(e.maxAlt)}°` : `${Math.round(e.maxAlt)}° о ${time.format(e.bestTime)}`}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenInSimulator({
                        objectId: e.id,
                        bortle: city.bortle,
                        ...(e.id === 'moon' ? { moonAge: Math.round(report.moonAge) } : {}),
                      })
                    }
                    aria-label={`Показати в симуляторі: ${obj.name}`}
                    className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-200 transition hover:border-indigo-400 hover:text-indigo-200"
                  >
                    У симулятор
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
