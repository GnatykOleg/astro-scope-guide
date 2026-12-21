import { useEffect, useRef, useState } from 'react'
import { getSkyObject } from '../data/skyObjects'
import { limitingMagnitude, trueFov, type SimulatorSettings } from '../lib/optics'
import { describeSky, drawSky, loadSkyImages, type SkyImages } from '../lib/skyRenderer'

const pct = (v: number) => (v >= 0.1 ? `${Math.round(v * 100)}%` : `${(v * 100).toFixed(1)}%`)

export function EyepieceViewport({ settings }: { settings: SimulatorSettings }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [px, setPx] = useState(0)
  // лічильник завантажених знімків: після кожного перемальовуємо поле
  const [loaded, setLoaded] = useState(0)
  const [images] = useState<SkyImages>(() => loadSkyImages(() => setLoaded((n) => n + 1)))

  // розмір canvas у фізичних пікселях стежить за CSS-розміром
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
    drawSky(ctx, px, settings, images)
  }, [px, settings, images, loaded])

  const obj = getSkyObject(settings.objectId)
  const info = describeSky(settings)
  const fov = trueFov(settings)

  return (
    <section className="flex min-h-0 flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div className="grid min-h-80 flex-1 place-items-center [container-type:size]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Поле зору окуляра: ${obj.name}`}
          className="size-[min(100cqw,100cqh)] rounded-full border-8 border-slate-800 shadow-[0_0_60px_rgba(99,102,241,0.15)] ring-1 ring-slate-700"
        />
      </div>
      <div className="shrink-0 space-y-1 text-center text-sm text-slate-400">
        <p>
          Поле зору {fov.toFixed(2)}° · {obj.name}
          {info.fieldShare !== null
            ? ` займає ${pct(info.fieldShare)} діаметра поля`
            : ` · гранична величина ${limitingMagnitude(settings.aperture, settings.bortle).toFixed(1)} m`}
        </p>
        {obj.image && (
          <p className="text-xs text-slate-500">
            Знімок:{' '}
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
          <p className="text-amber-400">Об’єкт дуже малий у полі — візьміть окуляр з меншою фокусною відстанню.</p>
        )}
        {info.visibility !== null && info.visibility < 0.2 && (
          <p className="text-amber-400">За такого неба (Bortle {settings.bortle}) об’єкт майже не видно — потрібне темніше небо.</p>
        )}
      </div>
    </section>
  )
}
