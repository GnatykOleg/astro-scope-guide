import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from './optics'
import { decodeSettings, encodeSettings, hasSettingsParams } from './settingsStorage'

const parse = (q: string) => new URLSearchParams(q)

describe('settings URL encoding', () => {
  it('round-trips settings', () => {
    const s = { aperture: 200, focalLength: 1200, eyepiece: 10, bortle: 3, afov: 82, barlow: 2, seeing: 4, moonAge: 5, darkAdapted: false, objectId: 'm31' as const }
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

  it('snaps eyepiece field to a known design and rejects odd Barlow values', () => {
    const s = decodeSettings(parse('af=70&bl=7&se=99'))
    expect(s).toMatchObject({ afov: 68, barlow: 1, seeing: 5 })
  })

  it('clamps the Moon age and reads the dark adaptation flag', () => {
    expect(decodeSettings(parse('mp=99&da=0'))).toMatchObject({ moonAge: 29, darkAdapted: false })
    expect(decodeSettings(parse('da=maybe')).darkAdapted).toBe(true)
  })

  it('detects settings params', () => {
    expect(hasSettingsParams(parse('ap=100'))).toBe(true)
    expect(hasSettingsParams(parse('x=1'))).toBe(false)
  })
})
