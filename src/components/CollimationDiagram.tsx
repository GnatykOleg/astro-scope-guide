import { msg } from '../i18n/translate'
import { useT } from '../i18n/context'
export type CollimationState = 'secondary' | 'primary' | 'aligned'

const LABELS: Record<CollimationState, string> = {
  secondary: msg('Вторинне дзеркало зміщене'),
  primary: msg('Головне дзеркало не співвісне'),
  aligned: msg('Юстування завершене'),
}

/**
 * Schematic view down the focuser of a Newtonian: tube wall, secondary mirror,
 * the primary's reflection and the secondary's own reflection with the eyepiece dot.
 */
export function CollimationDiagram({ state }: { state: CollimationState }) {
  const t = useT()
  const secondary = state === 'secondary' ? { cx: 64, cy: 52, rx: 36, ry: 30 } : { cx: 60, cy: 60, rx: 36, ry: 36 }
  const primary = state === 'aligned' ? { cx: 60, cy: 60 } : state === 'primary' ? { cx: 68, cy: 56 } : { cx: 64, cy: 52 }
  const ring = state === 'aligned' ? { cx: 60, cy: 60 } : state === 'primary' ? { cx: 50, cy: 66 } : { cx: 64, cy: 52 }

  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={t('Схема: {label}', { label: t(LABELS[state]) })} className="mx-auto size-40">
      <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#475569" strokeWidth="2" />
      <ellipse {...secondary} fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
      <circle cx={primary.cx} cy={primary.cy} r="26" fill="#312e81" stroke="#818cf8" strokeWidth="1.5" />
      <circle cx={ring.cx} cy={ring.cy} r="12" fill="#0f172a" stroke="#c7d2fe" strokeWidth="1.5" />
      <circle cx={ring.cx} cy={ring.cy} r="3" fill="#e2e8f0" />
    </svg>
  )
}

export const COLLIMATION_LABELS = LABELS
