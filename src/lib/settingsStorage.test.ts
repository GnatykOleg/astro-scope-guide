import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from './optics'
import { decodeSettings, encodeSettings, hasSettingsParams } from './settingsStorage'

const parse = (q: string) => new URLSearchParams(q)

describe('settings URL encoding', () => {
  it('round-trips settings', () => {
    const s = { aperture: 200, focalLength: 1200, eyepiece: 10, bortle: 3, objectId: 'm31' as const }
    expect(decodeSettings(parse(encodeSettings(s)))).toEqual(s)
  })

  it('clamps out-of-range values', () => {
    const s = decodeSettings(parse('ap=9999&fl=1&ep=-5&b=42'))
    expect(s).toMatchObject({ aperture: 400, focalLength: 300, eyepiece: 4, bortle: 9 })
  })

  it('ignores garbage and unknown objects', () => {
    const s = decodeSettings(parse('ap=abc&fl=&o=nope'))
    expect(s).toEqual(DEFAULT_SETTINGS)
  })

  it('detects settings params', () => {
    expect(hasSettingsParams(parse('ap=100'))).toBe(true)
    expect(hasSettingsParams(parse('x=1'))).toBe(false)
  })
})
