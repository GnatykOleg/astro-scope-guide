import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Compass, Eye, Flashlight, Moon, Telescope } from 'lucide-react'
import { ControlsPanel } from './components/ControlsPanel'
import { Footer } from './components/Footer'
import { HomePage } from './components/HomePage'
import { InfoTip } from './components/InfoTip'
import { ScrollToTop } from './components/ScrollToTop'
import { EyepieceViewport } from './components/EyepieceViewport'
import { TelescopeIllustration } from './components/TelescopeIllustration'
import { TelescopeRecommender } from './components/TelescopeRecommender'
import { DESIGN_LABELS, type Telescope as TelescopeModel } from './data/telescopes'
import { DEFAULT_SETTINGS, LIMITS, type SimulatorSettings, type TelescopePreset } from './lib/optics'
import { decodeSettings, encodeSettings, hasSettingsParams, loadNightMode, loadSettings, saveNightMode, saveSettings } from './lib/settingsStorage'
import { useLang, useT } from './i18n/context'
import { msg } from './i18n/translate'

// pages that are not needed at first load (and pull in astronomy-engine and the glossary) are split out
const TonightPage = lazy(() => import('./components/TonightPage').then((m) => ({ default: m.TonightPage })))
const MethodPage = lazy(() => import('./components/MethodPage').then((m) => ({ default: m.MethodPage })))
const SourcesPage = lazy(() => import('./components/SourcesPage').then((m) => ({ default: m.SourcesPage })))
const LearnPage = lazy(() => import('./components/LearnPage').then((m) => ({ default: m.LearnPage })))

type Tab = 'home' | 'simulator' | 'recommender' | 'tonight' | 'learn' | 'sources' | 'method'

// same order as the cards on the home page
const TABS = [
  { id: 'recommender', label: msg('Підбір телескопа'), icon: Compass },
  { id: 'simulator', label: msg('Симулятор окуляра'), icon: Eye },
  { id: 'tonight', label: msg('Що видно сьогодні'), icon: Moon },
  { id: 'learn', label: msg('Довідник'), icon: BookOpen },
] as const

/** The active section lives in the URL hash, so deep links and browser Back work (also on GitHub Pages). */
const parseHash = (): { tab: Tab; params: URLSearchParams } => {
  const [path, query = ''] = window.location.hash.replace(/^#\/?/, '').split('?')
  const tab: Tab = path === 'simulator' || path === 'recommender' || path === 'tonight' || path === 'learn' || path === 'sources' || path === 'method' ? path : 'home'
  return { tab, params: new URLSearchParams(query) }
}

const initialSettings = (): SimulatorSettings => {
  const base = loadSettings() ?? DEFAULT_SETTINGS
  const { params } = parseHash()
  return hasSettingsParams(params) ? decodeSettings(params, base) : base
}

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))

function Loading() {
  const t = useT()
  return (
    <p role="status" className="py-10 text-center text-sm text-slate-400">
      {t('Завантаження…')}
    </p>
  )
}

function LanguageSwitch() {
  const t = useT()
  const { lang, setLang } = useLang()
  return (
    <div role="group" aria-label={t('Мова інтерфейсу')} className="flex rounded-lg border border-slate-700 p-0.5 text-sm">
      {(['uk', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={l === 'uk' ? 'Українська' : 'English'}
          onClick={() => setLang(l)}
          className={`rounded-md px-2.5 py-1 font-medium uppercase transition focus-visible:outline-2 focus-visible:outline-indigo-300 ${lang === l ? 'bg-indigo-500/20 text-indigo-100' : 'text-slate-400 hover:text-slate-200'}`}
        >
          {l}
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const t = useT()
  const [night, setNight] = useState(loadNightMode)
  // lazy sections mount on first visit and stay mounted afterwards, like the others
  const [visited, setVisited] = useState<Tab[]>([])
  const [tab, setTab] = useState<Tab>(() => parseHash().tab)
  const [settings, setSettings] = useState<SimulatorSettings>(initialSettings)
  const mainRef = useRef<HTMLElement>(null)
  const [scrolled, setScrolled] = useState(false)

  if (!visited.includes(tab)) setVisited([...visited, tab])

  /** Telescope applied from the recommender; drives the back-to-results banner. */
  const [applied, setApplied] = useState<TelescopeModel | null>(null)

  useEffect(() => {
    const onHash = () => {
      const { tab: next, params } = parseHash()
      setTab(next)
      if (next === 'simulator' && hasSettingsParams(params)) setSettings((s) => decodeSettings(params, s))
      if (next === 'recommender') setApplied(null)
      window.scrollTo({ top: 0 })
      mainRef.current?.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // on narrow screens the tab bar scrolls sideways; keep the active tab in view
  useEffect(() => {
    document.getElementById(`tab-${tab}`)?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [tab])

  useEffect(() => {
    saveSettings(settings)
    // keep the address shareable; replaceState does not add history entries or fire hashchange
    if (tab === 'simulator') window.history.replaceState(null, '', `#/simulator?${encodeSettings(settings)}`)
  }, [settings, tab])

  useEffect(() => {
    document.documentElement.classList.toggle('night', night)
    saveNightMode(night)
  }, [night])

  // simulator shortcuts: +/- magnification, [ ] aperture, N night mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return
      const nudge = (key: 'aperture' | 'eyepiece', delta: number) =>
        setSettings((s) => ({ ...s, [key]: Math.min(LIMITS[key].max, Math.max(LIMITS[key].min, s[key] + delta)) }))
      if (e.key === 'n' || e.key === 'N') setNight((v) => !v)
      else if (tab !== 'simulator') return
      else if (e.key === '+' || e.key === '=') nudge('eyepiece', -LIMITS.eyepiece.step)
      else if (e.key === '-') nudge('eyepiece', LIMITS.eyepiece.step)
      else if (e.key === ']') nudge('aperture', LIMITS.aperture.step)
      else if (e.key === '[') nudge('aperture', -LIMITS.aperture.step)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tab])

  const goTo = (next: Tab) => {
    window.location.hash = next === 'home' ? '#/' : `#/${next}`
  }

  const applyPreset = (preset: TelescopePreset, telescope: TelescopeModel) => {
    setSettings((s) => ({ ...s, ...preset }))
    setApplied(telescope)
    goTo('simulator')
  }

  const openInSimulator = (patch: Partial<SimulatorSettings>) => {
    setSettings((s) => ({ ...s, ...patch }))
    setApplied(null)
    goTo('simulator')
  }

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-slate-800 bg-slate-900/60 px-4 py-2">
        <a
          href="#/"
          aria-label={t('astro-scope-guide: на головну сторінку')}
          className="flex items-center gap-3 rounded-lg transition hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300"
        >
          <Telescope className="size-6 text-indigo-400" />
          <h1 className="text-lg font-semibold tracking-tight">astro-scope-guide</h1>
        </a>

        <nav role="tablist" aria-label={t('Розділи')} className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1">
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
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-300 ${active ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-indigo-500/40' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
              >
                <Icon className="size-4" />
                {t(label)}
              </button>
            )
          })}
        </nav>

        {/* One pill: the info button cannot be nested in the toggle button, so both share the border */}
        <div
          className={`ml-auto inline-flex items-center rounded-lg border text-sm transition ${night ? 'border-indigo-400 bg-indigo-500/15 text-indigo-100' : 'border-slate-700 text-slate-300 hover:border-slate-500'}`}
        >
          <button
            type="button"
            aria-pressed={night}
            onClick={() => setNight((v) => !v)}
            title={t('Нічний режим (N)')}
            className="inline-flex items-center gap-2 rounded-l-lg py-1.5 pr-1.5 pl-3 focus-visible:outline-2 focus-visible:outline-indigo-300"
          >
            <Flashlight className="size-4" />
            {t('Нічний режим')}
          </button>
          <span className="pr-2.5">
            <InfoTip term="nightMode" />
          </span>
        </div>
        <LanguageSwitch />
      </header>

      <main ref={mainRef} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 400)} className="flex min-h-0 flex-1 flex-col overflow-auto p-4">
        <div id="panel-home" role="tabpanel" aria-labelledby="tab-home" hidden={tab !== 'home'}>
          <HomePage onOpenSimulator={() => goTo('simulator')} onOpenRecommender={() => goTo('recommender')} onOpenTonight={() => goTo('tonight')} onOpenLearn={() => goTo('learn')} />
        </div>

        <div
          id="panel-simulator"
          role="tabpanel"
          aria-labelledby="tab-simulator"
          hidden={tab !== 'simulator'}
          className="flex flex-col lg:h-full"
        >
          {applied && (
            <div className="mb-4 flex shrink-0 flex-col gap-3 rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-3 sm:flex-row sm:items-center sm:gap-4 sm:pr-4">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <TelescopeIllustration design={applied.design} className="h-14 w-20 shrink-0 rounded-lg bg-slate-950/60 object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-indigo-300">{t('Параметри застосовано з підбору')}</div>
                  <div className="font-medium sm:truncate">{t(applied.name)}</div>
                  <div className="text-xs text-slate-400">{t(DESIGN_LABELS[applied.design])}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => goTo('recommender')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 sm:w-auto"
              >
                <ArrowLeft className="size-4" />
                {t('Назад до результатів підбору')}
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[340px_1fr]">
            <ControlsPanel settings={settings} onChange={setSettings} />
            <EyepieceViewport settings={settings} className="order-first lg:order-none" />
          </div>
        </div>

        <div id="panel-recommender" role="tabpanel" aria-labelledby="tab-recommender" hidden={tab !== 'recommender'}>
          <TelescopeRecommender onApply={applyPreset} />
        </div>

        <div id="panel-tonight" role="tabpanel" aria-labelledby="tab-tonight" hidden={tab !== 'tonight'}>
          {visited.includes('tonight') && (
            <Suspense fallback={<Loading />}>
              <TonightPage onOpenInSimulator={openInSimulator} />
            </Suspense>
          )}
        </div>

        <div id="panel-learn" role="tabpanel" aria-labelledby="tab-learn" hidden={tab !== 'learn'}>
          {visited.includes('learn') && (
            <Suspense fallback={<Loading />}>
              <LearnPage onOpen={goTo} />
            </Suspense>
          )}
        </div>

        <div id="panel-sources" role="tabpanel" aria-label={t('Джерела й ліцензії')} hidden={tab !== 'sources'}>
          {visited.includes('sources') && (
            <Suspense fallback={<Loading />}>
              <SourcesPage />
            </Suspense>
          )}
        </div>

        <div id="panel-method" role="tabpanel" aria-label={t('Методика й точність')} hidden={tab !== 'method'}>
          {visited.includes('method') && (
            <Suspense fallback={<Loading />}>
              <MethodPage />
            </Suspense>
          )}
        </div>

        {tab !== 'simulator' && <Footer />}
      </main>
      <ScrollToTop visible={scrolled} onClick={() => mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })} />
    </div>
  )
}
