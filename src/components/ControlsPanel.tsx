import { useId, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Link2, SlidersHorizontal } from 'lucide-react'
import type { GlossaryKey } from '../data/glossary'
import { encodeSettings } from '../lib/settingsStorage'
import { InfoTip } from './InfoTip'
import { SavedPresets } from './SavedPresets'
import { CITIES } from '../data/cities'
import { CATEGORY_LABELS, SKY_OBJECTS, getSkyObject, type ObjectCategory } from '../data/skyObjects'
import {
  BARLOW_OPTIONS,
  BORTLE_LABELS,
  dawesLimit,
  EYEPIECE_TYPES,
  SEEING_LABELS,
  exitPupil,
  focalRatio,
  LIMITS,
  effectiveLimit,
  moonPhaseName,
  magnification,
  maxUsefulMagnification,
  trueFov,
  type SimulatorSettings,
} from '../lib/optics'
import { clamp } from '../lib/math'

interface Props {
  settings: SimulatorSettings
  onChange: (settings: SimulatorSettings) => void
}

interface SliderProps {
  label: string
  term: GlossaryKey
  value: number
  unit?: string
  min: number
  max: number
  /** Step of the arrow buttons (the slider itself moves by 1) */
  step?: number
  hint?: string
  onChange: (value: number) => void
}

function NumberInput({
  id,
  value,
  min,
  max,
  onCommit,
}: {
  id: string
  value: number
  min: number
  max: number
  onCommit: (value: number) => void
}) {
  // keep a draft while typing; clamp to the allowed range only on commit
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    if (draft !== null && draft !== '') onCommit(clamp(Math.round(Number(draft)), min, max))
    setDraft(null)
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      value={draft ?? String(value)}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 5))}
      onFocus={(e) => e.target.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit()
        if (e.key === 'Escape') setDraft(null)
      }}
      className="w-16 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-right font-mono text-sm text-indigo-200 focus:border-indigo-400 focus:outline-none"
    />
  )
}

function Slider({ label, term, value, unit, min, max, step = 1, hint, onChange }: SliderProps) {
  const id = useId()
  // arrows snap to the next multiple of the step
  const nudge = (dir: 1 | -1) => onChange(clamp(Math.round(value / step) * step + dir * step, min, max))
  const arrow =
    'inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-slate-700 text-slate-300 transition hover:border-indigo-400 hover:text-indigo-200 disabled:opacity-30 disabled:hover:border-slate-700 disabled:hover:text-slate-300 focus-visible:outline-2 focus-visible:outline-indigo-300'

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-1.5 text-slate-300">
          <label htmlFor={id}>{label}</label>
          <InfoTip term={term} />
        </span>
        <span className="flex items-center gap-1 text-xs text-slate-400">
          <NumberInput id={id} value={value} min={min} max={max} onCommit={onChange} />
          {unit && <span className="w-5">{unit}</span>}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`${label}: зменшити на ${step}`} disabled={value <= min} onClick={() => nudge(-1)} className={arrow}>
          <ChevronLeft className="size-4" />
        </button>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="min-w-0 flex-1 accent-indigo-500"
        />
        <button type="button" aria-label={`${label}: збільшити на ${step}`} disabled={value >= max} onClick={() => nudge(1)} className={arrow}>
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="mt-1 flex justify-between text-xs text-slate-400">
        <span>{hint}</span>
        <span>
          {min}–{max}
          {unit ? ` ${unit}` : ''} · крок {step}
        </span>
      </div>
    </div>
  )
}

function Segmented({
  label,
  term,
  options,
  value,
  hint,
  onChange,
}: {
  label: string
  term: GlossaryKey
  options: { value: number; text: string; title?: string }[]
  value: number
  hint?: string
  onChange: (value: number) => void
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm text-slate-300">
        <span className="flex items-center gap-1.5">
          {label}
          <InfoTip term={term} />
        </span>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>
      <div role="group" aria-label={label} className="flex gap-1 rounded-lg bg-slate-950/60 p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            title={o.title}
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`flex-1 rounded-md px-2 py-1 text-sm transition ${value === o.value ? 'bg-indigo-500/20 text-indigo-200' : 'text-slate-400 hover:text-slate-200'}`}
          >
            {o.text}
          </button>
        ))}
      </div>
    </div>
  )
}

function Stat({ label, value, term }: { label: string; value: string; term: GlossaryKey }) {
  return (
    <div className="rounded-lg bg-slate-950/60 px-2.5 py-1.5">
      <div className="flex items-center gap-1 text-xs text-slate-400">
        {label}
        <InfoTip term={term} />
      </div>
      <div className="font-mono text-sm text-slate-100">{value}</div>
    </div>
  )
}

function CopyLinkButton({ settings }: { settings: SimulatorSettings }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/simulator?${encodeSettings(settings)}`
    try {
      await navigator.clipboard.writeText(url)
      setState('copied')
    } catch {
      setState('failed')
    }
    window.setTimeout(() => setState('idle'), 2000)
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-300 transition hover:border-indigo-400 hover:text-indigo-200"
    >
      {state === 'copied' ? <Check className="size-3.5 text-emerald-400" /> : <Link2 className="size-3.5" />}
      {state === 'copied' ? 'Скопійовано' : state === 'failed' ? 'Не вдалося' : 'Копіювати посилання'}
    </button>
  )
}

export function ControlsPanel({ settings, onChange }: Props) {
  const set = <K extends keyof SimulatorSettings>(key: K) => (value: number) =>
    onChange({ ...settings, [key]: value })

  const mag = magnification(settings)
  const category = getSkyObject(settings.objectId).category
  const categories = Object.keys(CATEGORY_LABELS) as ObjectCategory[]
  const chooseCategory = (c: ObjectCategory) => {
    const first = SKY_OBJECTS.find((o) => o.category === c)
    if (first) onChange({ ...settings, objectId: first.id })
  }

  return (
    <aside className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 lg:overflow-y-auto">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-slate-400">
          <SlidersHorizontal className="size-4" />
          Параметри
        </h2>
        <CopyLinkButton settings={settings} />
      </div>

      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
          Об’єкт спостереження
          <InfoTip term="object" />
        </h3>
        <div role="tablist" aria-label="Категорія об’єкта" className="grid grid-cols-3 gap-1 rounded-lg bg-slate-950/60 p-1">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => chooseCategory(c)}
              className={`rounded-md px-2 py-1.5 text-sm transition ${category === c ? 'bg-indigo-500/20 text-indigo-200' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SKY_OBJECTS.filter((o) => o.category === category).map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={settings.objectId === o.id}
              onClick={() => onChange({ ...settings, objectId: o.id })}
              className={`rounded-full border px-3 py-1 text-xs transition ${settings.objectId === o.id ? 'border-indigo-400 bg-indigo-500/15 text-indigo-100' : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'}`}
            >
              {o.name}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-slate-400">{getSkyObject(settings.objectId).note}</p>
      </div>

      {settings.objectId === 'moon' && (
        <Slider
          label="Фаза Місяця"
          term="moonPhase"
          value={settings.moonAge}
          unit="доба"
          {...LIMITS.moonAge}
          hint={moonPhaseName(settings.moonAge)}
          onChange={set('moonAge')}
        />
      )}

      <Slider label="Апертура телескопа" term="aperture" value={settings.aperture} unit="мм" {...LIMITS.aperture} onChange={set('aperture')} />
      <Slider label="Фокус телескопа" term="focalLength" value={settings.focalLength} unit="мм" {...LIMITS.focalLength} onChange={set('focalLength')} />
      <Slider label="Фокус окуляра" term="eyepiece" value={settings.eyepiece} unit="мм" {...LIMITS.eyepiece} onChange={set('eyepiece')} />
      <div>
        <div className="mb-1.5 flex items-center gap-1.5 text-sm text-slate-300">
          <label htmlFor="afov">Тип окуляра</label>
          <InfoTip term="afov" />
        </div>
        <select
          id="afov"
          value={settings.afov}
          onChange={(e) => onChange({ ...settings, afov: Number(e.target.value) })}
          className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-200 focus:border-indigo-400 focus:outline-none"
        >
          {EYEPIECE_TYPES.map((t) => (
            <option key={t.afov} value={t.afov}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <Segmented
        label="Лінза Барлоу"
        term="barlow"
        options={BARLOW_OPTIONS.map((b) => ({ value: b, text: b === 1 ? 'Без' : `${b}×` }))}
        value={settings.barlow}
        onChange={set('barlow')}
      />
      <Slider
        label="Шкала Бортла"
        term="bortle"
        value={settings.bortle}
        {...LIMITS.bortle}
        hint={BORTLE_LABELS[settings.bortle - 1]}
        onChange={set('bortle')}
      />

      <div>
        <label htmlFor="city-bortle" className="mb-1.5 block text-sm text-slate-300">
          Підібрати Бортл за містом
        </label>
        <select
          id="city-bortle"
          value=""
          onChange={(e) => {
            const city = CITIES.find((c) => c.name === e.target.value)
            if (city) onChange({ ...settings, bortle: city.bortle })
          }}
          className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-200 focus:border-indigo-400 focus:outline-none"
        >
          <option value="">Оберіть місто…</option>
          {CITIES.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name} · центр ≈ {c.bortle}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-slate-400">Орієнтовно для центру міста; за його межами небо темніше.</p>
      </div>

      <Segmented
        label="Сінг (атмосфера)"
        term="seeing"
        options={SEEING_LABELS.map((text, i) => ({ value: i + 1, text: String(i + 1), title: text }))}
        value={settings.seeing}
        hint={SEEING_LABELS[settings.seeing - 1]}
        onChange={set('seeing')}
      />

      <div className="flex items-center justify-between gap-2 text-sm text-slate-300">
        <span className="flex items-center gap-1.5">
          Око адаптоване до темряви
          <InfoTip term="adaptation" />
        </span>
        <input
          type="checkbox"
          role="switch"
          aria-label="Око адаптоване до темряви"
          checked={settings.darkAdapted}
          onChange={(e) => onChange({ ...settings, darkAdapted: e.target.checked })}
          className="size-4 accent-indigo-500"
        />
      </div>

      <div>
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">Розрахунок</h3>
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-2 xl:grid-cols-3">
          <Stat term="fRatio" label="Світлосила" value={`f/${focalRatio(settings).toFixed(1)}`} />
          <Stat term="magnification" label="Збільшення" value={`${mag.toFixed(0)}×`} />
          <Stat term="trueFov" label="Справжнє поле" value={`${trueFov(settings).toFixed(2)}°`} />
          <Stat term="exitPupil" label="Вихідна зіниця" value={`${exitPupil(settings).toFixed(1)} мм`} />
          <Stat term="limitingMag" label="Гранична величина" value={`${effectiveLimit(settings).toFixed(1)} m`} />
          <Stat term="dawes" label="Межа Доуза" value={`${dawesLimit(settings.aperture).toFixed(2)}″`} />
          <Stat term="maxUseful" label="Макс. корисне" value={`${maxUsefulMagnification(settings.aperture)}×`} />
        </div>
        {mag > maxUsefulMagnification(settings.aperture) && (
          <p className="mt-2 text-xs text-amber-400">
            Збільшення перевищує корисну межу — картинка буде розмитою.
          </p>
        )}
      </div>
      <SavedPresets settings={settings} onApply={onChange} />

      <details className="text-sm text-slate-300">
        <summary className="cursor-pointer text-xs font-medium uppercase tracking-wider text-slate-400">Гарячі клавіші</summary>
        <ul className="mt-2 space-y-1 text-xs text-slate-400">
          <li><kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">+</kbd> / <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">−</kbd> — більше / менше збільшення (окуляр ±1 мм)</li>
          <li><kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">[</kbd> / <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">]</kbd> — апертура ∓10 мм</li>
          <li><kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">N</kbd> — нічний режим</li>
        </ul>
      </details>
    </aside>
  )
}
