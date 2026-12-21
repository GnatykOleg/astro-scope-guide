import { useState } from 'react'
import { Bookmark, Trash2 } from 'lucide-react'
import { loadPresets, savePresets, type SavedPreset } from '../lib/settingsStorage'
import type { SimulatorSettings } from '../lib/optics'
import { InfoTip } from './InfoTip'
import { useT } from '../i18n/context'

interface Props {
  settings: SimulatorSettings
  onApply: (settings: SimulatorSettings) => void
}

const MAX_PRESETS = 12

/** Named simulator setups (telescope + eyepiece + sky) kept in localStorage. */
export function SavedPresets({ settings, onApply }: Props) {
  const t = useT()
  const [presets, setPresets] = useState<SavedPreset[]>(loadPresets)
  const [name, setName] = useState('')

  const update = (next: SavedPreset[]) => {
    setPresets(next)
    savePresets(next)
  }

  const save = () => {
    const trimmed = name.trim().slice(0, 30)
    if (!trimmed || presets.length >= MAX_PRESETS) return
    update([...presets, { id: crypto.randomUUID(), name: trimmed, settings }])
    setName('')
  }

  return (
    <div>
      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
        <Bookmark className="size-3.5" />
        {t('Мої налаштування')}
        <InfoTip term="presets" />
      </h3>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          placeholder={t('Назва, напр. «Мій Добсон»')}
          aria-label={t('Назва налаштування')}
          className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!name.trim() || presets.length >= MAX_PRESETS}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-200 transition hover:border-indigo-400 disabled:opacity-40"
        >
          {t('Зберегти')}
        </button>
      </form>
      {presets.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {presets.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-md bg-slate-950/60 px-2.5 py-1.5 text-sm">
              <button type="button" onClick={() => onApply(p.settings)} className="min-w-0 flex-1 truncate text-left text-slate-200 hover:text-indigo-200">
                {p.name}
                <span className="ml-2 font-mono text-xs text-slate-400">
                  {p.settings.aperture}/{p.settings.focalLength} · {p.settings.eyepiece} {t('мм')}
                </span>
              </button>
              <button
                type="button"
                aria-label={t('Видалити: {name}', { name: p.name })}
                onClick={() => update(presets.filter((x) => x.id !== p.id))}
                className="text-slate-400 hover:text-red-300"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
