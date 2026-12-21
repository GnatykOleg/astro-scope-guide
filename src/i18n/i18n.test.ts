import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CITIES } from '../data/cities'
import { GLOSSARY } from '../data/glossary'
import { SKY_OBJECTS, CATEGORY_LABELS } from '../data/skyObjects'
import { TELESCOPE_PHOTOS } from '../data/telescopePhotos'
import { DESIGN_LABELS, TELESCOPES } from '../data/telescopes'
import { EN } from './en'
import { setCurrentLang, setEnglish, tr } from './translate'

const SRC = join(process.cwd(), 'src')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(name) && !/\.test\.ts$/.test(name) && !path.endsWith('i18n/en.ts') && !path.endsWith('i18n/translate.ts') ? [path] : []
  })
}

/** Ukrainian strings passed to t(), tr() or msg() in the source. */
function literalsFromSource(): string[] {
  const found = new Set<string>()
  const call = /(?<![\w.])(?:t|tr|msg)\(\s*'((?:[^'\\]|\\.)*)'/g
  for (const file of sourceFiles(SRC)) {
    for (const m of readFileSync(file, 'utf8').matchAll(call)) found.add(m[1])
  }
  return [...found]
}

/** Display strings that live in data modules and are translated where they are shown. */
function literalsFromData(): string[] {
  const out: string[] = []
  for (const t of TELESCOPES) out.push(t.name, t.type, t.summary, ...t.pros, ...t.cons, ...t.extras, ...Object.values(t.targetNotes))
  out.push(...Object.values(DESIGN_LABELS), ...Object.values(CATEGORY_LABELS))
  for (const g of Object.values(GLOSSARY)) out.push(g.title, g.text)
  for (const o of SKY_OBJECTS) out.push(o.name, o.note)
  out.push(...CITIES.map((c) => c.name))
  for (const photos of Object.values(TELESCOPE_PHOTOS)) for (const p of photos) out.push(p.alt, p.caption)
  return out
}

const unescape = (s: string) => s.replace(/\\'/g, "'")
const keys = [...new Set([...literalsFromSource().map(unescape), ...literalsFromData()])].filter((k) => /[А-Яа-яІіЇїЄєҐґ]/.test(k))
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe('English translation', () => {
  it('covers every Ukrainian string shown in the interface', () => {
    const missing = keys.filter((k) => !(k in EN))
    if (process.env.I18N_DUMP) writeFileSync(process.env.I18N_DUMP, JSON.stringify(missing, null, 1))
    expect(missing).toEqual([])
  })

  it('has no stale entries', () => {
    const used = new Set(keys)
    expect(Object.keys(EN).filter((k) => !used.has(k))).toEqual([])
  })

  it('keeps placeholders identical to the source text', () => {
    for (const [uk, en] of Object.entries(EN)) expect(placeholders(en), uk).toEqual(placeholders(uk))
  })

  it('has no empty translations', () => {
    for (const [uk, en] of Object.entries(EN)) expect(en.trim().length, uk).toBeGreaterThan(0)
  })

  it('contains no Cyrillic in the English text', () => {
    for (const [uk, en] of Object.entries(EN)) expect(/[А-Яа-яІіЇїЄєҐґ]/.test(en), uk).toBe(false)
  })
})

describe('tr', () => {
  setEnglish(EN)

  it('fills placeholders and falls back to the source text', () => {
    setCurrentLang('uk')
    expect(tr('Фокус {mm} мм', { mm: 5 })).toBe('Фокус 5 мм')
    setCurrentLang('en')
    expect(tr('невідомий рядок {x}', { x: 1 })).toBe('невідомий рядок 1')
    setCurrentLang('uk')
  })
})
