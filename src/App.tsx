import { useState } from 'react'
import { Compass, Eye, Telescope } from 'lucide-react'
import { ControlsPanel } from './components/ControlsPanel'
import { EyepieceViewport } from './components/EyepieceViewport'
import { TelescopeRecommender } from './components/TelescopeRecommender'
import { DEFAULT_SETTINGS, type SimulatorSettings, type TelescopePreset } from './lib/optics'

type Tab = 'simulator' | 'recommender'

const TABS = [
  { id: 'simulator', label: 'Симулятор окуляра', icon: Eye },
  { id: 'recommender', label: 'Підбір телескопа', icon: Compass },
] as const

export default function App() {
  const [tab, setTab] = useState<Tab>('simulator')
  const [settings, setSettings] = useState<SimulatorSettings>(DEFAULT_SETTINGS)

  const applyPreset = (preset: TelescopePreset) => {
    setSettings((s) => ({ ...s, ...preset }))
    setTab('simulator')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-slate-800 bg-slate-900/60 px-6 py-3">
        <div className="flex items-center gap-3">
          <Telescope className="size-6 text-indigo-400" />
          <h1 className="text-lg font-semibold tracking-tight">Симулятор Окуляра</h1>
        </div>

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
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-300 ${active ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-indigo-500/40' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
              >
                <Icon className="size-4" />
                {label}
              </button>
            )
          })}
        </nav>
      </header>

      <main className="flex-1 p-6">
        <div
          id="panel-simulator"
          role="tabpanel"
          aria-labelledby="tab-simulator"
          hidden={tab !== 'simulator'}
          className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]"
        >
          <ControlsPanel settings={settings} onChange={setSettings} />
          <EyepieceViewport settings={settings} />
        </div>

        <div id="panel-recommender" role="tabpanel" aria-labelledby="tab-recommender" hidden={tab !== 'recommender'}>
          <TelescopeRecommender onApply={applyPreset} />
        </div>
      </main>
    </div>
  )
}
