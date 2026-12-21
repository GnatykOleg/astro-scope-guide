import { useEffect, useRef, useState } from 'react'
import { getSkyObject } from '../data/skyObjects'
import { effectiveLimit, trueFov, type SimulatorSettings } from '../lib/optics'
import { describeSky, drawSky, ensureSkyImage, type SkyImages } from '../lib/skyRenderer'
import { useT } from '../i18n/context'

/** Earth's rotation moves the sky 15 arcseconds per second. */
const SIDEREAL_ARCMIN_PER_SEC = 0.25

const pct = (v: number) => (v >= 0.1 ? `${Math.round(v * 100)}%` : `${(v * 100).toFixed(1)}%`)

export function EyepieceViewport({ settings, className = '' }: { settings: SimulatorSettings; className?: string }) {
  const t = useT()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [px, setPx] = useState(0)
  // counts loaded photos; each load triggers a redraw
  const [loaded, setLoaded] = useState(0)
  // untracked mount: the sky drifts at the sidereal rate
  const [drifting, setDrifting] = useState(false)
  const [driftArcmin, setDriftArcmin] = useState(0)
  const imagesRef = useRef<SkyImages>({})

  // keep the canvas pixel size in sync with its CSS size
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const update = () => setPx(Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || px === 0) return
    canvas.width = px
    canvas.height = px
    ensureSkyImage(imagesRef.current, settings.objectId, () => setLoaded((n) => n + 1))
    drawSky(ctx, px, settings, imagesRef.current, driftArcmin)
  }, [px, settings, loaded, driftArcmin])

  useEffect(() => {
    if (!drifting) return
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      setDriftArcmin(((now - start) / 1000) * SIDEREAL_ARCMIN_PER_SEC)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [drifting])

  const toggleDrift = () => {
    setDriftArcmin(0)
    setDrifting((d) => !d)
  }

  const obj = getSkyObject(settings.objectId)
  const info = describeSky(settings)
  const fov = trueFov(settings)

  return (
    <section
      className={`flex min-h-0 flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3 max-lg:sticky max-lg:-top-4 max-lg:z-10 lg:bg-slate-900/40 lg:p-4 ${className}`}
    >
      <div className="grid h-[34dvh] min-h-44 flex-1 place-items-center [container-type:size] lg:h-auto lg:min-h-80">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t('Поле зору окуляра: {name}', { name: t(obj.name) })}
          className="size-[min(100cqw,100cqh)] rounded-full border-8 border-slate-800 shadow-[0_0_60px_rgba(99,102,241,0.15)] ring-1 ring-slate-700"
        />
      </div>
      <div className="shrink-0 space-y-1 text-center text-sm text-slate-400">
        <p>
          {t('Поле зору {fov}° · {name}', { fov: fov.toFixed(2), name: t(obj.name) })}
          {info.fieldShare !== null
            ? ` ${t('займає {pct} діаметра поля', { pct: pct(info.fieldShare) })}`
            : ` · ${t('гранична величина {mag} m', { mag: effectiveLimit(settings).toFixed(1) })}`}
        </p>
        <button
          type="button"
          aria-pressed={drifting}
          onClick={toggleDrift}
          className={`rounded-full border px-3 py-1 text-xs transition ${drifting ? 'border-indigo-400 bg-indigo-500/15 text-indigo-100' : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'}`}
        >
          {drifting ? t('Зупинити дрейф') : t('Показати дрейф (без приводу)')}
        </button>
        {obj.image && (
          <p className="text-xs text-slate-400">
            {t('Знімок:')}{' '}
            <a href={obj.image.page} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-300">
              {obj.image.author}
            </a>
            {' · '}
            {obj.image.licenseUrl ? (
              <a href={obj.image.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-300">
                {obj.image.license}
              </a>
            ) : (
              obj.image.license
            )}
          </p>
        )}
        {info.fieldShare !== null && info.fieldShare < 0.03 && (
          <p className="text-amber-400">{t('Об’єкт дуже малий у полі — візьміть окуляр з меншою фокусною відстанню.')}</p>
        )}
        {info.visibility !== null && info.visibility < 0.2 && (
          <p className="text-amber-400">{t('За такого неба (Bortle {bortle}) об’єкт майже не видно — потрібне темніше небо.', { bortle: settings.bortle })}</p>
        )}
      </div>
    </section>
  )
}
