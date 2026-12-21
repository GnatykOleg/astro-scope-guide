import { useEffect, useState } from 'react'
import { ArrowLeft, Compass, Eye, Telescope } from 'lucide-react'
import { ControlsPanel } from './components/ControlsPanel'
import { HomePage } from './components/HomePage'
import { EyepieceViewport } from './components/EyepieceViewport'
import { TelescopeIllustration } from './components/TelescopeIllustration'
import { TelescopeRecommender } from './components/TelescopeRecommender'
import { DESIGN_LABELS, type Telescope as TelescopeModel } from './data/telescopes'
import { DEFAULT_SETTINGS, type SimulatorSettings, type TelescopePreset } from './lib/optics'

type Tab = 'home' | 'simulator' | 'recommender'

// порядок збігається з карточками на головній: спершу підбір, потім симулятор
const TABS = [
  { id: 'recommender', label: 'Підбір телескопа', icon: Compass },
  { id: 'simulator', label: 'Симулятор окуляра', icon: Eye },
] as const

/** Розділ зберігається в хеші адреси (#/simulator), тож працює і на GitHub Pages, і кнопка «Назад» браузера. */
const tabFromHash = (): Tab => {
  const h = window.location.hash.replace(/^#\/?/, '')
  return h === 'simulator' || h === 'recommender' ? h : 'home'
}

export default function App() {
  const [tab, setTab] = useState<Tab>(tabFromHash)
  const [settings, setSettings] = useState<SimulatorSettings>(DEFAULT_SETTINGS)

  /** Телескоп, параметри якого застосовано з підбору (для кнопки «назад до результатів»). */
  const [applied, setApplied] = useState<TelescopeModel | null>(null)

  useEffect(() => {
    const onHash = () => {
      const next = tabFromHash()
      setTab(next)
      if (next === 'recommender') setApplied(null)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const goTo = (next: Tab) => {
    window.location.hash = next === 'home' ? '#/' : `#/${next}`
  }

  const applyPreset = (preset: TelescopePreset, telescope: TelescopeModel) => {
    setSettings((s) => ({ ...s, ...preset }))
    setApplied(telescope)
    goTo('simulator')
  }

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-slate-800 bg-slate-900/60 px-4 py-2">
        <a
          href="#/"
          aria-label="astro-scope-guide: на головну сторінку"
          className="flex items-center gap-3 rounded-lg transition hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300"
        >
          <Telescope className="size-6 text-indigo-400" />
          <h1 className="text-lg font-semibold tracking-tight">astro-scope-guide</h1>
        </a>

        <nav role="tablist" aria-label="Розділи" className="flex gap-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                id={`tab-${id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`panel-${id}`}
                onClick={() => goTo(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-300 ${active ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-indigo-500/40' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
              >
                <Icon className="size-4" />
                {label}
              </button>
            )
          })}
        </nav>
      </header>

      <main className="min-h-0 flex-1 overflow-auto p-4">
        <div id="panel-home" role="tabpanel" aria-labelledby="tab-home" hidden={tab !== 'home'}>
          <HomePage onOpenSimulator={() => goTo('simulator')} onOpenRecommender={() => goTo('recommender')} />
        </div>

        <div
          id="panel-simulator"
          role="tabpanel"
          aria-labelledby="tab-simulator"
          hidden={tab !== 'simulator'}
          className="flex flex-col lg:h-full"
        >
          {applied && (
            <div className="mb-4 flex shrink-0 flex-wrap items-center gap-4 rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-3 pr-4">
              <TelescopeIllustration design={applied.design} className="h-14 w-20 shrink-0 rounded-lg bg-slate-950/60 object-cover" />
              <div className="min-w-0 flex-1">
                <div className="text-xs text-indigo-300">Параметри застосовано з підбору</div>
                <div className="truncate font-medium">{applied.name}</div>
                <div className="text-xs text-slate-400">{DESIGN_LABELS[applied.design]}</div>
              </div>
              <button
                type="button"
                onClick={() => goTo('recommender')}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              >
                <ArrowLeft className="size-4" />
                Назад до результатів підбору
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[340px_1fr]">
            <ControlsPanel settings={settings} onChange={setSettings} />
            <EyepieceViewport settings={settings} />
          </div>
        </div>

        <div id="panel-recommender" role="tabpanel" aria-labelledby="tab-recommender" hidden={tab !== 'recommender'}>
          <TelescopeRecommender onApply={applyPreset} />
        </div>
      </main>
    </div>
  )
}
