import { msg } from '../i18n/translate'
import { useState } from 'react'
import { CollimationGuide } from './CollimationGuide'
import { FirstNightChecklist } from './FirstNightChecklist'
import { GlossaryList } from './GlossaryList'
import { ResourcesList } from './ResourcesList'
import { StartGuide } from './StartGuide'
import { useT } from '../i18n/context'

const SECTIONS = [
  { id: 'start', label: msg('З чого почати') },
  { id: 'checklist', label: msg('Перша ніч') },
  { id: 'collimation', label: msg('Юстування') },
  { id: 'glossary', label: msg('Словник') },
  { id: 'resources', label: msg('Корисні ресурси') },
] as const

type SectionId = (typeof SECTIONS)[number]['id']

interface Props {
  onOpen: (section: 'recommender' | 'simulator' | 'tonight') => void
}

/** Reference pages: getting started, first-night checklist, collimation and a glossary. */
export function LearnPage({ onOpen }: Props) {
  const t = useT()
  const [section, setSection] = useState<SectionId>('start')

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{t('Довідник')}</h2>
        <p className="mt-1 text-sm text-slate-400">{t('Короткі матеріали для початківця: від першого вибору до юстування й термінів.')}</p>
      </div>

      <div role="group" aria-label={t('Розділи довідника')} className="flex flex-wrap gap-1.5">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={section === s.id}
            onClick={() => setSection(s.id)}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${section === s.id ? 'border-indigo-400 bg-indigo-500/15 text-indigo-100' : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'}`}
          >
            {t(s.label)}
          </button>
        ))}
      </div>

      {section === 'start' && <StartGuide onOpen={onOpen} />}
      {section === 'checklist' && <FirstNightChecklist />}
      {section === 'collimation' && <CollimationGuide />}
      {section === 'glossary' && <GlossaryList />}
      {section === 'resources' && <ResourcesList />}
    </div>
  )
}
