import { getSkyObject, type SkyObjectId } from '../data/skyObjects'
import {
  dawesLimit,
  effectiveLimit,
  MOON_SYNODIC_DAYS,
  magnification,
  SEEING_ARCSEC,
  maxUsefulMagnification,
  trueFov,
  type SimulatorSettings,
} from './optics'
import { clamp } from './math'

/** Seeded PRNG so the sky stays stable between redraws. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}


/** Diameter of the sampled sky patch, degrees; must exceed the largest true field (~7°). */
const FIELD_DEG = 8
const STAR_MAG_MAX = 12
/** Cumulative density: N(<m) ≈ 0.12 · 10^(0.48 · (m − 6)) stars per square degree. */
const STAR_SLOPE = 0.48

interface Star {
  x: number
  y: number
  mag: number
}

const STARS: Star[] = (() => {
  const rand = mulberry32(42)
  const area = Math.PI * (FIELD_DEG / 2) ** 2
  const total = Math.round(0.12 * 10 ** (STAR_SLOPE * (STAR_MAG_MAX - 6)) * area)
  const stars: Star[] = []
  for (let i = 0; i < total; i++) {
    const mag = STAR_MAG_MAX + Math.log10(rand() || 1e-9) / STAR_SLOPE
    if (mag < 0) continue
    const r = Math.sqrt(rand()) * (FIELD_DEG / 2)
    const a = rand() * Math.PI * 2
    stars.push({ x: r * Math.cos(a), y: r * Math.sin(a), mag })
  }
  return stars
})()

function drawBackground(ctx: CanvasRenderingContext2D, px: number, bortle: number) {
  const glow = (bortle - 1) / 8
  const g = ctx.createRadialGradient(px / 2, px / 2, 0, px / 2, px / 2, px / 2)
  g.addColorStop(0, `hsl(28 45% ${glow * 17}%)`)
  g.addColorStop(1, `hsl(28 45% ${glow * 24}%)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, px, px)
}

/** Draws the star field twice, shifted, so a drifting sky wraps around instead of leaving a gap. */
function drawDriftingStars(ctx: CanvasRenderingContext2D, px: number, fov: number, limit: number, driftPx: number) {
  const shift = ((driftPx % px) + px) % px
  for (const dx of [shift, shift - px]) {
    ctx.save()
    ctx.translate(dx, 0)
    drawStars(ctx, px, fov, limit)
    ctx.restore()
  }
}

function drawStars(ctx: CanvasRenderingContext2D, px: number, fov: number, limit: number) {
  const unit = px / 100
  const pxPerDeg = px / fov
  const half = px / 2
  ctx.fillStyle = '#fff'
  for (const s of STARS) {
    if (s.mag > limit) continue
    const x = half + s.x * pxPerDeg
    const y = half + s.y * pxPerDeg
    if (x < -4 || y < -4 || x > px + 4 || y > px + 4) continue
    const r = Math.min(0.7, 0.12 + (limit - s.mag) * 0.06) * unit
    ctx.globalAlpha = Math.min(1, 0.35 + (limit - s.mag) * 0.2)
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}


/** Surface-brightness limit for extended objects by Bortle class. */
const SKY_SB_LIMIT = [14.5, 14, 13.4, 12.8, 12.2, 11.6, 10.9, 10.2, 9.5]

/** How visible an extended object is: depends on the sky, aperture and whether the eye is dark-adapted. */
function visibility(surfaceBrightness: number, s: SimulatorSettings) {
  const score = SKY_SB_LIMIT[s.bortle - 1] - surfaceBrightness + 1.5 * Math.log10(s.aperture / 50)
  return clamp(0.5 + 0.28 * score, 0, 1) * (s.darkAdapted ? 1 : 0.5)
}

function drawM13(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pxAm: number,
  v: number,
  aperture: number,
  px: number,
) {
  const Rc = 10 * pxAm
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rc)
  g.addColorStop(0, `rgba(255,246,222,${0.4 * v})`)
  g.addColorStop(0.3, `rgba(235,235,230,${0.2 * v})`)
  g.addColorStop(1, 'rgba(235,235,230,0)')
  ctx.fillStyle = g
  ctx.fillRect(cx - Rc, cy - Rc, Rc * 2, Rc * 2)

  // larger apertures resolve more individual stars
  const n = Math.round(320 * clamp((aperture - 60) / 160, 0.05, 1))
  const rand = mulberry32(13)
  ctx.fillStyle = '#fff'
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(-2 * Math.log(rand() || 1e-9)) * 0.28 * Rc
    const a = rand() * Math.PI * 2
    ctx.globalAlpha = clamp(v, 0, 1) * (0.4 + rand() * 0.6)
    ctx.beginPath()
    ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), Math.max(0.5, (px / 700) * 0.9), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}


export type SkyImages = Partial<Record<SkyObjectId, HTMLImageElement>>

/** Starts loading the photo of an object the first time it is needed; calls onLoad when it arrives. */
export function ensureSkyImage(images: SkyImages, id: SkyObjectId, onLoad: () => void) {
  const src = getSkyObject(id).image?.src
  if (!src || images[id]) return
  const img = new Image()
  img.onload = onLoad
  img.src = src
  images[id] = img
}

const featherCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>()
const edgeFadeCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>()

/** Copy of the photo that fades only the outer margin, so stars near the sides of wide fields stay. */
function edgeFaded(img: HTMLImageElement): HTMLCanvasElement {
  const cached = edgeFadeCache.get(img)
  if (cached) return cached
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const o = c.getContext('2d')
  if (o) {
    o.drawImage(img, 0, 0)
    o.globalCompositeOperation = 'destination-in'
    for (const horizontal of [true, false]) {
      const g = horizontal ? o.createLinearGradient(0, 0, c.width, 0) : o.createLinearGradient(0, 0, 0, c.height)
      g.addColorStop(0, 'rgba(0,0,0,0)')
      g.addColorStop(0.08, 'rgba(0,0,0,1)')
      g.addColorStop(0.92, 'rgba(0,0,0,1)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      o.fillStyle = g
      o.fillRect(0, 0, c.width, c.height)
    }
  }
  edgeFadeCache.set(img, c)
  return c
}

/** Copy of the photo with soft transparent edges so rectangular crops do not show on the sky. */
function feathered(img: HTMLImageElement): HTMLCanvasElement {
  const cached = featherCache.get(img)
  if (cached) return cached
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const o = c.getContext('2d')
  if (o) {
    o.drawImage(img, 0, 0)
    o.globalCompositeOperation = 'destination-in'
    const r = Math.min(c.width, c.height) / 2
    const g = o.createRadialGradient(c.width / 2, c.height / 2, 0, c.width / 2, c.height / 2, r)
    g.addColorStop(0, 'rgba(0,0,0,1)')
    g.addColorStop(0.55, 'rgba(0,0,0,1)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    o.fillStyle = g
    o.fillRect(0, 0, c.width, c.height)
  }
  featherCache.set(img, c)
  return c
}

interface PhotoOptions {
  alpha: number
  /** CSS filter that mutes the photo; the eye sees paler colors than a camera */
  look: string
  /** Fade the edges (for crops whose background is not black) */
  feather?: boolean | 'edges'
  /** Blur from diffraction and over-magnification, canvas pixels */
  blurPx: number
}

/** Draws a photo at the scale of its angular width; 'screen' blending hides the black background. */
function drawPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  widthArcmin: number,
  pxAm: number,
  c: number,
  { alpha, look, blurPx, feather }: PhotoOptions,
) {
  if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0) return
  const w = widthArcmin * pxAm
  const h = (w * img.naturalHeight) / img.naturalWidth
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.globalAlpha = clamp(alpha, 0, 1)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.filter = blurPx > 0.3 ? `${look} blur(${blurPx.toFixed(2)}px)` : look
  ctx.drawImage(feather === 'edges' ? edgeFaded(img) : feather ? feathered(img) : img, c - w / 2, c - h / 2, w, h)
  ctx.restore()
}


/**
 * Draws the Moon lit according to its age: the lit part is the limb half-disc plus or minus
 * the half-ellipse of the terminator.
 */
function drawMoon(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  widthArcmin: number,
  pxAm: number,
  px: number,
  age: number,
  blurPx: number,
) {
  if (!img || !img.complete || img.naturalWidth === 0) return
  const phase = (age / MOON_SYNODIC_DAYS) * Math.PI * 2
  const waxing = age <= MOON_SYNODIC_DAYS / 2
  const cos = Math.cos(phase)
  const c = px / 2
  const w = widthArcmin * pxAm
  const h = (w * img.naturalHeight) / img.naturalWidth
  const radius = w / 2

  const layer = document.createElement('canvas')
  layer.width = px
  layer.height = px
  const lc = layer.getContext('2d')
  if (!lc) return
  lc.imageSmoothingQuality = 'high'
  lc.filter = blurPx > 0.3 ? `grayscale(0.15) blur(${blurPx.toFixed(2)}px)` : 'grayscale(0.15)'
  lc.drawImage(img, c - w / 2, c - h / 2, w, h)
  lc.filter = 'none'

  const mask = document.createElement('canvas')
  mask.width = px
  mask.height = px
  const mc = mask.getContext('2d')
  if (!mc) return
  mc.translate(c, c)
  mc.scale(waxing ? 1 : -1, 1)
  mc.filter = `blur(${Math.max(0.6, radius * 0.01).toFixed(2)}px)`
  mc.fillStyle = '#fff'
  mc.beginPath()
  mc.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2, false)
  // crescent: the terminator bulges toward the lit side; gibbous: toward the dark side
  mc.ellipse(0, 0, Math.abs(cos) * radius, radius, 0, Math.PI / 2, cos > 0 ? -Math.PI / 2 : (3 * Math.PI) / 2, cos > 0)
  mc.closePath()
  mc.fill()

  // faint earthshine keeps the dark limb barely visible
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.globalAlpha = 0.05
  ctx.drawImage(layer, 0, 0)
  ctx.restore()

  lc.globalCompositeOperation = 'destination-in'
  lc.drawImage(mask, 0, 0)
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.drawImage(layer, 0, 0)
  ctx.restore()
}

export interface SkyInfo {
  /** Share of the field diameter the object spans (0-1+); null for the star field */
  fieldShare: number | null
  /** How visible the object is under current conditions, 0-1 (Deep Sky only) */
  visibility: number | null
}

export function describeSky(s: SimulatorSettings): SkyInfo {
  const obj = getSkyObject(s.objectId)
  const fovArcmin = trueFov(s) * 60
  return {
    fieldShare: obj.category === 'stars' ? null : obj.sizeArcmin / fovArcmin,
    visibility:
      obj.category === 'deepsky' && obj.surfaceBrightness !== undefined
        ? visibility(obj.surfaceBrightness, s)
        : null,
  }
}

export function drawSky(
  ctx: CanvasRenderingContext2D,
  px: number,
  s: SimulatorSettings,
  images: SkyImages = {},
  /** How far the sky has drifted across the field (untracked mount), arcminutes; positive moves right */
  driftArcmin = 0,
) {
  const obj = getSkyObject(s.objectId)
  const fov = trueFov(s)
  const limit = effectiveLimit(s)
  const pxAm = px / (fov * 60)
  const c = px / 2

  ctx.clearRect(0, 0, px, px)
  drawBackground(ctx, px, s.bortle)
  const driftPx = driftArcmin * (px / (fov * 60))
  if (obj.id !== 'moon') drawDriftingStars(ctx, px, fov, limit, driftPx)

  // blur: diffraction (Dawes limit ≈ 116″/D) plus over-magnification
  const arcsecPerPx = 60 / pxAm
  const diffraction = (dawesLimit(s.aperture) / arcsecPerPx) * 0.5
  const seeing = (SEEING_ARCSEC[s.seeing - 1] / arcsecPerPx) * 0.4
  const over = magnification(s) / maxUsefulMagnification(s.aperture)
  const overBlur = over > 1 ? Math.min(6, (over - 1) * 4) * (px / 700) : 0
  const blurPx = Math.min(px * 0.03, Math.hypot(diffraction, seeing, overBlur))
  const photo = obj.image
  const sb = obj.surfaceBrightness

  ctx.save()
  ctx.translate(driftPx, 0)
  switch (obj.id) {
    case 'moon':
      drawMoon(ctx, images.moon, photo?.widthArcmin ?? 31, pxAm, px, s.moonAge, blurPx)
      break
    case 'jupiter': {
      // Galilean moons: Io, Europa, Ganymede, Callisto (arcminutes from the center)
      ctx.fillStyle = '#fff'
      for (const off of [-2, 3.1, -5, 8.8]) {
        const x = c + off * pxAm
        if (x < 0 || x > px) continue
        ctx.beginPath()
        ctx.arc(x, c, Math.max(0.8, (px / 700) * 1.4), 0, Math.PI * 2)
        ctx.fill()
      }
      drawPhoto(ctx, images.jupiter, photo?.widthArcmin ?? 0.7, pxAm, c, { alpha: 1, look: 'saturate(0.8)', blurPx })
      break
    }
    case 'saturn':
      drawPhoto(ctx, images.saturn, photo?.widthArcmin ?? 0.7, pxAm, c, { alpha: 1, look: 'saturate(0.8)', blurPx })
      break
    case 'm31': {
      const v = visibility(sb ?? 13, s)
      drawPhoto(ctx, images.m31, photo?.widthArcmin ?? 180, pxAm, c, { alpha: v, look: 'grayscale(0.8) brightness(0.9)', blurPx, feather: 'edges' })
      break
    }
    case 'm42': {
      const v = visibility(sb ?? 11, s)
      drawPhoto(ctx, images.m42, photo?.widthArcmin ?? 30, pxAm, c, { alpha: v * 0.9, look: 'grayscale(0.75) brightness(0.9)', blurPx, feather: true })
      break
    }
    case 'm13': {
      const v = visibility(sb ?? 12, s)
      drawM13(ctx, c, c, pxAm, v, s.aperture, px)
      drawPhoto(ctx, images.m13, photo?.widthArcmin ?? 3.3, pxAm, c, { alpha: v, look: 'grayscale(0.6)', blurPx, feather: true })
      break
    }
    case 'm45': {
      const v = visibility(sb ?? 11.6, s)
      drawPhoto(ctx, images.m45, photo?.widthArcmin ?? 82, pxAm, c, { alpha: v * 0.9, look: 'grayscale(0.8) contrast(1.5) brightness(0.9)', blurPx, feather: 'edges' })
      break
    }
    case 'dc': {
      const v = visibility(sb ?? 12.7, s)
      drawPhoto(ctx, images.dc, photo?.widthArcmin ?? 200, pxAm, c, { alpha: v, look: 'grayscale(0.5)', blurPx, feather: 'edges' })
      break
    }
    case 'm57': {
      const v = visibility(sb ?? 9, s)
      drawPhoto(ctx, images.m57, photo?.widthArcmin ?? 2.3, pxAm, c, { alpha: v * 0.9, look: 'grayscale(0.8) brightness(0.9)', blurPx, feather: true })
      break
    }
    default:
      break
  }
  ctx.restore()
}
