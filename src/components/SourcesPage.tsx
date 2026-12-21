import { SourcesList } from './SourcesList'
import { useT } from '../i18n/context'

/** Full credits page, opened from the footer. */
export function SourcesPage() {
  const t = useT()
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{t('Джерела й ліцензії')}</h2>
        <p className="mt-1 text-sm text-slate-400">{t('Авторство знімків, бібліотеки й примітки про точність розрахунків.')}</p>
      </div>
      <SourcesList />
    </div>
  )
}
