import { ArrowUp } from 'lucide-react'
import { useT } from '../i18n/context'

/** Floating button shown once the page has been scrolled down a bit. */
export function ScrollToTop({ visible, onClick }: { visible: boolean; onClick: () => void }) {
  const t = useT()
  if (!visible) return null
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t('Нагору')}
      title={t('Нагору')}
      className="fixed right-4 bottom-4 z-30 grid size-11 place-items-center rounded-full border border-slate-600 bg-slate-800/95 text-slate-100 shadow-lg transition hover:border-indigo-400 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-indigo-300"
    >
      <ArrowUp className="size-5" />
    </button>
  )
}
