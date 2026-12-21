import { useEffect, useMemo, useState } from 'react'
import { Cloud, ExternalLink, Moon } from 'lucide-react'
import { CITIES, getCity } from '../data/cities'
import { getSkyObject } from '../data/skyObjects'
import type { SimulatorSettings } from '../lib/optics'
import { currentLocale, msg } from '../i18n/translate'
import { NIGHT_SUN_ALT, tonightReport, type TonightEntry } from '../lib/tonight'
import { cloudVerdict, fetchNightClouds, inForecastRange, type CloudVerdict } from '../lib/weather'
import { lightPollutionUrl, windyUrl } from '../data/resources'
import { useT } from '../i18n/context'

const VERDICT_TEXT: Record<TonightEntry['verdict'], string> = {
  good: msg('Добре видно'),
  low: msg('Низько над горизонтом'),
  never: msg('Не піднімається достатньо'),
}

const VERDICT_STYLE: Record<TonightEntry['verdict'], string> = {
  good: msg('text-emerald-300'),
  low: msg('text-amber-300'),
  never: msg('text-slate-400'),
}

const CLOUD_TEXT: Record<CloudVerdict, string> = {
  clear: msg('Небо переважно ясне — вечір підходить для спостережень.'),
  partly: msg('Мінлива хмарність — деякі години можуть бути придатними.'),
  overcast: msg('Здебільшого хмарно — об’єктів, імовірно, не буде видно.'),
}

const CLOUD_STYLE: Record<CloudVerdict, string> = {
  clear: 'text-emerald-300',
  partly: 'text-amber-300',
  overcast: 'text-rose-300',
}

type CloudState = { status: 'idle' | 'loading' | 'error' | 'unavailable' } | { status: 'ok'; pct: number }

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
  const t = useT()
  const [cityName, setCityName] = useState('Київ')
  const [date, setDate] = useState(todayIso)
  const city = getCity(cityName)

  const report = useMemo(() => (date ? tonightReport(date, city.lat, city.lon) : null), [date, city])
  const nightStart = report?.nightStart ?? null
  const nightEnd = report?.nightEnd ?? null
  const [clouds, setClouds] = useState<{ key: string; state: CloudState }>({ key: '', state: { status: 'idle' } })
  const cloudKey = `${city.name}|${date}`
  const cloudState: CloudState = clouds.key === cloudKey ? clouds.state : { status: 'loading' }

  useEffect(() => {
    const done = (state: CloudState) => setClouds({ key: cloudKey, state })
    if (!date || !nightStart || !nightEnd || !inForecastRange(date)) {
      // Deferred so that the state is not set synchronously inside the effect.
      const timer = setTimeout(() => done({ status: 'unavailable' }), 0)
      return () => clearTimeout(timer)
    }
    const ctrl = new AbortController()
    fetchNightClouds(city.lat, city.lon, nightStart, nightEnd, ctrl.signal)
      .then((pct) => done({ status: 'ok', pct }))
      .catch(() => !ctrl.signal.aborted && done({ status: 'error' }))
    return () => ctrl.abort()
  }, [cloudKey, date, city.lat, city.lon, nightStart, nightEnd])

  const time = new Intl.DateTimeFormat(currentLocale(), { hour: '2-digit', minute: '2-digit', timeZone: city.tz })

  const field =
    'w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-200 focus:border-indigo-400 focus:outline-none'

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{t('Що видно сьогодні')}</h2>
        <p className="mt-1 text-sm text-slate-400">
          {t('Обирайте місто й дату: покажемо, які об’єкти цього вечора високо над горизонтом, коли найкраще їх дивитися і як заважає Місяць.')}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 text-sm text-slate-300">
          <label htmlFor="tonight-city">{t('Місто')}</label>
          <select id="tonight-city" value={cityName} onChange={(e) => setCityName(e.target.value)} className={field}>
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {t(c.name)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5 text-sm text-slate-300">
          <label htmlFor="tonight-date">{t('Дата')}</label>
          <input id="tonight-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
        </div>
      </div>

      {report && (
        <>
          <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">
            <Moon className="mt-0.5 size-5 shrink-0 text-indigo-300" />
            <div>
              {t('Місяць: {age} доба, освітлено {pct}%.', { age: Math.round(report.moonAge), pct: Math.round(report.moonIllumination * 100) })}
              {report.moonIllumination > 0.5 && ` ${t('Яскравий Місяць засвічує слабкі туманності й галактики.')}`}
              {!report.fullDark && <div className="mt-1 text-amber-300">{t('У цей час року повністю темного неба немає — триває сутінкове світіння.')}</div>}
              <div className="mt-1 text-xs text-slate-400">
                {t('Бортл центру міста ≈ {n}; за містом небо темніше на 2–4 класи. Час локальний для міста.', { n: city.bortle })}
              </div>
              <div className="mt-1 text-xs text-slate-400">
                {t('«Ніч» — Сонце нижче {alt}°; для слабких об’єктів краще дочекатися −18°.', { alt: `−${Math.abs(NIGHT_SUN_ALT)}` })}{' '}
                <a href="#/method" className="underline hover:text-slate-200">
                  {t('Методика й точність')}
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">
            <div className="flex items-start gap-3">
              <Cloud className="mt-0.5 size-5 shrink-0 text-indigo-300" />
              <div aria-live="polite">
                <div className="font-medium text-slate-200">{t('Хмарність уночі')}</div>
                {cloudState.status === 'loading' && <div className="text-slate-400">{t('Завантажуємо прогноз…')}</div>}
                {cloudState.status === 'ok' && (
                  <div data-testid="cloud-result">
                    <span className={`font-semibold ${CLOUD_STYLE[cloudVerdict(cloudState.pct)]}`}>
                      {t('У середньому {pct}%.', { pct: Math.round(cloudState.pct) })}
                    </span>{' '}
                    {t(CLOUD_TEXT[cloudVerdict(cloudState.pct)])}
                  </div>
                )}
                {cloudState.status === 'error' && <div className="text-amber-300">{t('Не вдалося завантажити прогноз хмарності. Перевірте з’єднання або відкрийте Windy.')}</div>}
                {cloudState.status === 'unavailable' && (
                  <div className="text-slate-400">{t('Прогноз хмарності доступний приблизно на 2 тижні вперед і на кілька місяців назад.')}</div>
                )}
                <div className="mt-1 text-xs text-slate-400">{t('Дані: Open-Meteo. Це модельний прогноз, а не гарантія.')}</div>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              <a href={windyUrl(city.lat, city.lon)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200">
                {t('Хмари на Windy')} <ExternalLink className="size-3" aria-hidden />
              </a>
              <a href={lightPollutionUrl(city.lat, city.lon)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200">
                {t('Світлове забруднення місця')} <ExternalLink className="size-3" aria-hidden />
              </a>
            </div>
          </div>

          <ul className="space-y-2">
            {report.entries.map((e) => {
              const obj = getSkyObject(e.id)
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-800 bg-slate-900/40 p-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{t(obj.name)}</div>
                    <div className={`text-sm ${VERDICT_STYLE[e.verdict]}`}>
                      {t(VERDICT_TEXT[e.verdict])}
                      {e.moonWash && e.verdict !== 'never' && ` · ${t('заважає Місяць')}`}
                    </div>
                  </div>
                  <div className="text-right font-mono text-sm text-slate-300">
                    {e.verdict === 'never' ? t('макс. {alt}°', { alt: Math.round(e.maxAlt) }) : t('{alt}° о {time}', { alt: Math.round(e.maxAlt), time: time.format(e.bestTime) })}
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
                    aria-label={t('Показати в симуляторі: {name}', { name: t(obj.name) })}
                    className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-200 transition hover:border-indigo-400 hover:text-indigo-200"
                  >
                    {t('У симулятор')}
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
