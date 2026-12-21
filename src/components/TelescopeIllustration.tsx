import { useState } from 'react'
import { DESIGN_LABELS, type TelescopeDesign } from '../data/telescopes'
import { TELESCOPE_PHOTOS, thumbOf, type TelescopePhoto } from '../data/telescopePhotos'
import { useT } from '../i18n/context'

interface Props {
  design: TelescopeDesign
  className?: string
}

/** Primary photo of a telescope with the given optical design. */
export function TelescopeIllustration({ design, className }: Props) {
  const t = useT()
  const photo = TELESCOPE_PHOTOS[design][0]
  return <img src={photo.src} alt={`${t(DESIGN_LABELS[design])} — ${t(photo.alt)}`} loading="lazy" className={className} />
}

/** Credit line required by the CC licenses. */
function Credit({ photo }: { photo: TelescopePhoto }) {
  const t = useT()
  return (
    <>
      {t('Фото:')}{' '}
      <a href={photo.page} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-300">
        {photo.author ?? 'Wikimedia Commons'}
      </a>
      {' · '}
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-300">
          {photo.license}
        </a>
      ) : (
        photo.license
      )}
    </>
  )
}

/** Photos of a design with thumbnails to switch between them. */
export function TelescopeGallery({ design }: { design: TelescopeDesign }) {
  const t = useT()
  const photos = TELESCOPE_PHOTOS[design]
  const [index, setIndex] = useState(0)
  const photo = photos[index]

  return (
    <figure className="mb-5 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
      <img src={photo.src} alt={`${t(DESIGN_LABELS[design])} — ${t(photo.alt)}`} loading="lazy" className="mx-auto h-64 w-full rounded-md object-contain" />
      {photos.length > 1 && (
        <div role="group" aria-label={t('Інші фото цього типу')} className="mt-2 flex justify-center gap-2">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              aria-label={t('Фото {i} з {n}: {caption}', { i: i + 1, n: photos.length, caption: t(p.caption) })}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`overflow-hidden rounded-md border-2 transition ${i === index ? 'border-indigo-400' : 'border-slate-700 opacity-70 hover:opacity-100'}`}
            >
              <img src={thumbOf(p.src)} alt="" width={48} height={48} loading="lazy" className="size-12 object-cover" />
            </button>
          ))}
        </div>
      )}
      <figcaption className="mt-2 text-center text-xs text-slate-400">
        {t(photo.caption)} · <Credit photo={photo} />
        <span className="mt-0.5 block">{t('Фото ілюструє тип конструкції, а не обов’язково саме цю модель.')}</span>
      </figcaption>
    </figure>
  )
}
