import { SlidersHorizontal } from 'lucide-react'
import {
  BORTLE_LABELS,
  exitPupil,
  focalRatio,
  limitingMagnitude,
  magnification,
  maxUsefulMagnification,
  trueFov,
  type SimulatorSettings,
} from '../lib/optics'

interface Props {
  settings: SimulatorSettings
  onChange: (settings: SimulatorSettings) => void
}

interface SliderProps {
  label: string
  value: number
  unit?: string
  min: number
  max: number
  step?: number
  hint?: string
  onChange: (value: number) => void
}

function Slider({ label, value, unit, min, max, step = 1, hint, onChange }: SliderProps) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono text-indigo-300">
          {value}
          {unit && <span className="ml-0.5 text-slate-500">{unit}</span>}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-indigo-500"
      />
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </label>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-950/60 px-2.5 py-1.5">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-mono text-sm text-slate-100">{value}</div>
    </div>
  )
}

export function ControlsPanel({ settings, onChange }: Props) {
  const set = <K extends keyof SimulatorSettings>(key: K) => (value: number) =>
    onChange({ ...settings, [key]: value })

  const mag = magnification(settings)

  return (
    <aside className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 lg:overflow-y-auto">
      <h2 className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-slate-400">
        <SlidersHorizontal className="size-4" />
        Параметри
      </h2>

      <Slider label="Апертура телескопа" value={settings.aperture} unit="мм" min={50} max={400} onChange={set('aperture')} />
      <Slider label="Фокусна відстань телескопа" value={settings.focalLength} unit="мм" min={300} max={3000} step={10} onChange={set('focalLength')} />
      <Slider label="Фокусна відстань окуляра" value={settings.eyepiece} unit="мм" min={4} max={40} onChange={set('eyepiece')} />
      <Slider
        label="Шкала Бортла"
        value={settings.bortle}
        min={1}
        max={9}
        hint={BORTLE_LABELS[settings.bortle - 1]}
        onChange={set('bortle')}
      />

      <div>
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Розрахунок</h3>
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-2 xl:grid-cols-3">
          <Stat label="Світлосила" value={`f/${focalRatio(settings).toFixed(1)}`} />
          <Stat label="Збільшення" value={`${mag.toFixed(0)}×`} />
          <Stat label="Справжнє поле" value={`${trueFov(settings).toFixed(2)}°`} />
          <Stat label="Вихідна зіниця" value={`${exitPupil(settings).toFixed(1)} мм`} />
          <Stat label="Гранична величина" value={`${limitingMagnitude(settings.aperture, settings.bortle).toFixed(1)} m`} />
          <Stat label="Макс. корисне" value={`${maxUsefulMagnification(settings.aperture)}×`} />
        </div>
        {mag > maxUsefulMagnification(settings.aperture) && (
          <p className="mt-2 text-xs text-amber-400">
            Збільшення перевищує корисну межу — картинка буде розмитою.
          </p>
        )}
      </div>
    </aside>
  )
}
