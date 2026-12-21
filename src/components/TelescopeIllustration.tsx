import { DESIGN_LABELS, type TelescopeDesign } from '../data/telescopes'
import { TELESCOPE_PHOTOS } from '../data/telescopePhotos'

interface Props {
  design: TelescopeDesign
  className?: string
}

/** Фото телескопа відповідної оптичної схеми. */
export function TelescopeIllustration({ design, className }: Props) {
  const photo = TELESCOPE_PHOTOS[design]
  return <img src={photo.src} alt={`${DESIGN_LABELS[design]} — ${photo.alt}`} loading="lazy" className={className} />
}

/** Підпис з авторством, якого вимагають ліцензії CC. */
export function PhotoCredit({ design }: { design: TelescopeDesign }) {
  const p = TELESCOPE_PHOTOS[design]
  return (
    <>
      Фото:{' '}
      <a href={p.page} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-300">
        {p.author ?? 'Wikimedia Commons'}
      </a>
      {' · '}
      {p.licenseUrl ? (
        <a href={p.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-300">
          {p.license}
        </a>
      ) : (
        p.license
      )}
    </>
  )
}
