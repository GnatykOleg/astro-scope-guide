import { useMemo } from 'react'
import { limitingMagnitude, trueFov, type SimulatorSettings } from '../lib/optics'

interface Star {
  x: number
  y: number
  mag: number
}

/** Детермінований генератор, щоб зорі не «бігали» між рендерами. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const STARS: Star[] = (() => {
  const rand = mulberry32(42)
  return Array.from({ length: 1400 }, () => {
    const r = Math.sqrt(rand()) * 50
    const a = rand() * Math.PI * 2
    return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a), mag: 1 + 12 * Math.pow(rand(), 0.4) }
  })
})()

export function EyepieceViewport({ settings }: { settings: SimulatorSettings }) {
  const limit = limitingMagnitude(settings.aperture, settings.bortle)
  const visible = useMemo(() => STARS.filter((s) => s.mag <= limit), [limit])
  const glow = (settings.bortle - 1) / 8

  return (
    <section className="flex min-h-0 flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div className="grid min-h-80 flex-1 place-items-center [container-type:size]">
      <svg
        viewBox="0 0 100 100"
        role="img"
        aria-label="Поле зору окуляра"
        className="size-[min(100cqw,100cqh)] rounded-full border-8 border-slate-800 shadow-[0_0_60px_rgba(99,102,241,0.15)] ring-1 ring-slate-700"
      >
        <defs>
          <radialGradient id="sky" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={`hsl(28 45% ${glow * 17}%)`} />
            <stop offset="100%" stopColor={`hsl(28 45% ${glow * 24}%)`} />
          </radialGradient>
          <clipPath id="field">
            <circle cx="50" cy="50" r="50" />
          </clipPath>
        </defs>
        <g clipPath="url(#field)">
          <rect width="100" height="100" fill="url(#sky)" />
          {visible.map((s, i) => (
            <circle
              key={i}
              cx={s.x}
              cy={s.y}
              r={Math.min(0.55, 0.12 + (limit - s.mag) * 0.06)}
              fill="white"
              opacity={Math.min(1, 0.35 + (limit - s.mag) * 0.2)}
            />
          ))}
        </g>
      </svg>
      </div>
      <p className="shrink-0 text-center text-sm text-slate-400">
        Поле зору {trueFov(settings).toFixed(2)}° · видно зір: {visible.length}
      </p>
    </section>
  )
}
