import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SKY_OBJECTS } from './skyObjects'
import { TELESCOPE_PHOTOS } from './telescopePhotos'

const PUBLIC = join(process.cwd(), 'public')
/** Path of an asset() URL inside public/, whatever the Vite base is. */
const toFile = (src: string) => join(PUBLIC, src.slice(import.meta.env.BASE_URL.length))

const credits = [
  ...SKY_OBJECTS.flatMap((o) => (o.image ? [{ id: o.id, ...o.image }] : [])),
  ...Object.entries(TELESCOPE_PHOTOS).flatMap(([design, photos]) => photos.map((p, i) => ({ id: `${design}-${i}`, ...p }))),
]

describe('photo assets and credits', () => {
  it('every referenced file exists in public/', () => {
    for (const c of credits) expect(existsSync(toFile(c.src)), `${c.id}: ${c.src}`).toBe(true)
  })

  it('no file in public/sky or public/telescopes is unreferenced', () => {
    const used = new Set(credits.map((c) => toFile(c.src)))
    for (const dir of ['sky', 'telescopes']) {
      for (const f of readdirSync(join(PUBLIC, dir))) expect(used.has(join(PUBLIC, dir, f)), `${dir}/${f}`).toBe(true)
    }
  })

  it('every photo has a license and a Wikimedia Commons page', () => {
    for (const c of credits) {
      expect(c.license.length, c.id).toBeGreaterThan(0)
      expect(c.page, c.id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    }
  })

  it('only free licenses are used', () => {
    const free = /^(CC0|CC BY( 2\.0| 2\.5)?|CC BY-SA( 3\.0| 4\.0)?|Public domain)$/
    for (const c of credits) expect(c.license, c.id).toMatch(free)
  })

  it('photo files are served as WebP', () => {
    for (const c of credits) expect(c.src, c.id).toMatch(/\.webp$/)
  })
})
