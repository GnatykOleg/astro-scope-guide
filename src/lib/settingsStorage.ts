import { SKY_OBJECTS, type SkyObjectId } from '../data/skyObjects'
import { clamp } from './math'
import { BARLOW_OPTIONS, DEFAULT_SETTINGS, LIMITS, snapAfov, type SimulatorSettings } from './optics'

type NumericKey = keyof typeof LIMITS

/** Short URL parameter names of the numeric settings. */
const PARAMS: Record<NumericKey, string> = { aperture: 'ap', focalLength: 'fl', eyepiece: 'ep', bortle: 'b', seeing: 'se', moonAge: 'mp' }
const AFOV_PARAM = 'af'
const BARLOW_PARAM = 'bl'
const ADAPT_PARAM = 'da'
const OBJECT_PARAM = 'o'

const SETTINGS_KEY = 'asg.settings.v1'
const PRESETS_KEY = 'asg.presets.v1'
const QUIZ_KEY = 'asg.quiz.v1'

export interface SavedPreset {
  id: string
  name: string
  settings: SimulatorSettings
}

export const encodeSettings = (s: SimulatorSettings): string => {
  const params = new URLSearchParams()
  for (const key of Object.keys(PARAMS) as NumericKey[]) params.set(PARAMS[key], String(s[key]))
  params.set(AFOV_PARAM, String(s.afov))
  params.set(BARLOW_PARAM, String(s.barlow))
  params.set(ADAPT_PARAM, s.darkAdapted === false ? '0' : '1')
  params.set(OBJECT_PARAM, s.objectId)
  return params.toString()
}

export const hasSettingsParams = (params: URLSearchParams) =>
  [...Object.values(PARAMS), AFOV_PARAM, BARLOW_PARAM, ADAPT_PARAM, OBJECT_PARAM].some((p) => params.has(p))

/** Reads settings from URL parameters; missing or invalid values fall back to base. */
export function decodeSettings(params: URLSearchParams, base: SimulatorSettings = DEFAULT_SETTINGS): SimulatorSettings {
  const next = { ...base }
  for (const key of Object.keys(PARAMS) as NumericKey[]) {
    const raw = params.get(PARAMS[key])
    const value = raw === null || raw.trim() === '' ? NaN : Number(raw)
    if (Number.isFinite(value)) next[key] = clamp(Math.round(value), LIMITS[key].min, LIMITS[key].max)
  }
  const afov = Number(params.get(AFOV_PARAM))
  if (params.get(AFOV_PARAM) && Number.isFinite(afov)) next.afov = snapAfov(afov)
  const barlow = Number(params.get(BARLOW_PARAM))
  if ((BARLOW_OPTIONS as readonly number[]).includes(barlow)) next.barlow = barlow
  const adapt = params.get(ADAPT_PARAM)
  if (adapt === '0' || adapt === '1') next.darkAdapted = adapt === '1'
  const object = params.get(OBJECT_PARAM)
  if (object && SKY_OBJECTS.some((o) => o.id === object)) next.objectId = object as SkyObjectId
  return next
}

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage can be full or blocked; the app works fine without it
  }
}

export function loadSettings(): SimulatorSettings | null {
  const stored = read<Record<string, unknown>>(SETTINGS_KEY)
  if (!stored) return null
  return decodeSettings(new URLSearchParams(encodeSettings(stored as unknown as SimulatorSettings)))
}

export const saveSettings = (s: SimulatorSettings) => write(SETTINGS_KEY, s)

export function loadPresets(): SavedPreset[] {
  const list = read<SavedPreset[]>(PRESETS_KEY)
  if (!Array.isArray(list)) return []
  return list
    .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string' && p.settings)
    .map((p) => ({ ...p, settings: decodeSettings(new URLSearchParams(encodeSettings(p.settings as SimulatorSettings))) }))
}

export const savePresets = (list: SavedPreset[]) => write(PRESETS_KEY, list)

export const loadQuiz = <T>() => read<T>(QUIZ_KEY)
export const saveQuiz = (value: unknown) => write(QUIZ_KEY, value)

const CHECKLIST_KEY = 'asg.checklist.v1'

/** Ids of the checked first-night checklist items. */
export const loadChecklist = (): string[] => {
  const list = read<unknown>(CHECKLIST_KEY)
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []
}
export const saveChecklist = (ids: string[]) => write(CHECKLIST_KEY, ids)

const NIGHT_KEY = 'asg.night.v1'

export const loadNightMode = (): boolean => read<unknown>(NIGHT_KEY) === true
export const saveNightMode = (on: boolean) => write(NIGHT_KEY, on)

const LANG_KEY = 'asg.lang.v1'

export const loadLang = (): 'uk' | 'en' => (read<unknown>(LANG_KEY) === 'en' ? 'en' : 'uk')
export const saveLang = (lang: 'uk' | 'en') => write(LANG_KEY, lang)
