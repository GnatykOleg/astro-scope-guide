import { useEffect, useState, type ComponentType } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Car,
  Check,
  House,
  ExternalLink,
  Moon,
  RotateCcw,
  Sparkles,
  Telescope as TelescopeIcon,
  Wrench,
  X,
  Zap,
} from 'lucide-react'
import { currentLocale, msg } from '../i18n/translate'
import { PRICES, PRICES_AS_OF } from '../data/prices'
import { TELESCOPES, type Telescope } from '../data/telescopes'
import { TelescopeCompare } from './TelescopeCompare'
import { InfoTip } from './InfoTip'
import { TelescopeGallery } from './TelescopeIllustration'
import { focalRatio, type TelescopePreset } from '../lib/optics'
import { explainRejected, recommend, type Answers, type Recommendation } from '../lib/recommend'
import { loadQuiz, saveQuiz } from '../lib/settingsStorage'
import { useT } from '../i18n/context'

interface Option<V extends string> {
  value: V
  label: string
  icon: ComponentType<{ className?: string }>
}

interface Question {
  key: keyof Answers
  title: string
  options: Option<string>[]
}

const QUESTIONS: Question[] = [
  {
    key: 'location',
    title: msg('Де ви збираєтесь спостерігати?'),
    options: [
      { value: 'balcony', label: msg('Міський балкон (мало місця, засвітка)'), icon: Building2 },
      { value: 'yard', label: msg('Приватний двір / дача'), icon: House },
      { value: 'car', label: msg('Виїзди за місто на авто'), icon: Car },
    ],
  },
  {
    key: 'target',
    title: msg('Що хочете бачити в першу чергу?'),
    options: [
      { value: 'moon', label: msg('Місяць та планети'), icon: Moon },
      { value: 'deep', label: msg('Галактики та туманності (Deep Sky)'), icon: Sparkles },
      { value: 'universal', label: msg('Універсальний (всього потроху)'), icon: TelescopeIcon },
    ],
  },
  {
    key: 'ease',
    title: msg('Наскільки складним може бути налаштування?'),
    options: [
      { value: 'easy', label: msg('Дістав і дивись (без юстування)'), icon: Zap },
      { value: 'tinker', label: msg('Готовий налаштовувати заради потужної картинки'), icon: Wrench },
    ],
  },
]

type Draft = Partial<{ [K in keyof Answers]: Answers[K] }>

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1 font-mono text-xs text-slate-300">{children}</span>
}

function ResultCard({
  rec,
  best,
  onApply,
}: {
  rec: Recommendation
  best: boolean
  onApply: (preset: TelescopePreset, telescope: Telescope) => void
}) {
  const t = useT()
  const tel = rec.telescope
  return (
    <article
      className={`rounded-xl border p-6 ${best ? 'border-indigo-500/50 bg-slate-900/80' : 'border-slate-800 bg-slate-900/50'}`}
    >
      <TelescopeGallery design={tel.design} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className={`mb-1 text-xs font-medium uppercase tracking-wider ${best ? 'text-indigo-300' : 'text-slate-400'}`}>
            {rec.role === 'best' ? t('Найкраще підходить вам') : rec.role === 'starter' ? t('Недорогий старт') : t('Альтернатива')}
          </div>
          <h3 className="text-xl font-semibold">{t(tel.name)}</h3>
          <p className="mt-1 text-sm text-slate-400">{t(tel.summary)}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-semibold text-indigo-300">{rec.match}%</div>
          <div className="flex items-center justify-end gap-1 text-xs text-slate-400">
            {t('відповідність')}
            <InfoTip term="match" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Chip>
          {t('Апертура {mm} мм', { mm: tel.aperture })} <InfoTip term="aperture" />
        </Chip>
        <Chip>
          {t('Фокус {mm} мм', { mm: tel.focalLength })} <InfoTip term="focalLength" />
        </Chip>
        <Chip>
          f/{focalRatio({ ...tel, barlow: 1 }).toFixed(1)} <InfoTip term="fRatio" />
        </Chip>
        <Chip>{t(tel.type)}</Chip>
      </div>
      <p className="mt-2 text-sm text-slate-400">
        {t('Орієнтовна ціна: ≈ ${from} – ${to}', {
          from: PRICES[tel.id].from.toLocaleString(currentLocale()),
          to: PRICES[tel.id].to.toLocaleString(currentLocale()),
        })}
        <span className="text-slate-400"> {t('({year}; залежить від комплектації та магазину)', { year: t(PRICES_AS_OF) })}</span>
      </p>

      <p className="mt-1 text-sm text-slate-400">
        {t('Вага з монтуванням ≈ {kg} кг, труба {cm} см.', { kg: tel.weightKg, cm: tel.lengthCm })}
      </p>

      <h4 className="mb-2 mt-5 text-sm font-medium text-slate-300">{t('Чому він вам підходить')}</h4>
      <ul className="space-y-1.5 text-sm text-slate-300">
        {rec.reasons.map((r) => (
          <li key={r} className="flex gap-2">
            <ArrowRight className="mt-0.5 size-4 shrink-0 text-indigo-400" />
            <span>{r}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-medium text-emerald-400">{t('Плюси')}</h4>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {tel.pros.map((p) => (
              <li key={p} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                <span>{t(p)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-medium text-amber-400">{t('Мінуси')}</h4>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {tel.cons.map((c) => (
              <li key={c} className="flex gap-2">
                <X className="mt-0.5 size-4 shrink-0 text-amber-400" />
                <span>{t(c)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5">
        <h4 className="mb-2 text-sm font-medium text-slate-300">{t('Що докупити додатково')}</h4>
        <ul className="space-y-1.5 text-sm text-slate-300">
          {tel.extras.map((x) => (
            <li key={x} className="flex gap-2">
              <ArrowRight className="mt-0.5 size-4 shrink-0 text-indigo-400" />
              <span>{t(x)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
        <div className="mb-1 flex flex-wrap items-center gap-x-1 font-medium text-slate-200">
          {t('Небо за шкалою Бортла: {n}', { n: rec.preset.bortle })} <InfoTip term="bortle" /> · {t('гранична величина в цей телескоп ≈ {mag} m', { mag: rec.limitingMag.toFixed(1) })} <InfoTip term="limitingMag" />
        </div>
        {rec.bortleHint}
      </div>

      <button
        type="button"
        onClick={() => onApply(rec.preset, tel)}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
      >
        {t('Перевірити в симуляторі')}
        <ArrowRight className="size-4" />
      </button>
      <a
        href={`https://www.google.com/search?tbm=shop&q=${encodeURIComponent(tel.searchQuery)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-3 mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-indigo-400 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
      >
        {t('Шукати в магазинах')}
        <ExternalLink className="size-4" />
      </a>
      <p className="mt-2 text-xs text-slate-400">{t('Симулятор показує орієнтовну картинку, а не те, що ви точно побачите.')}</p>
    </article>
  )
}

/** Restores the quiz from storage, dropping anything that is not a valid answer. */
function restoreQuiz(): { step: number; answers: Draft } {
  const stored = loadQuiz<{ step?: unknown; answers?: Record<string, unknown> }>()
  const answers: Draft = {}
  for (const q of QUESTIONS) {
    const value = stored?.answers?.[q.key]
    if (q.options.some((o) => o.value === value)) (answers as Record<string, unknown>)[q.key] = value
  }
  const answered = QUESTIONS.filter((q) => answers[q.key] !== undefined).length
  const step = typeof stored?.step === 'number' ? stored.step : 0
  return { step: Math.min(Math.max(0, Math.floor(step)), answered), answers }
}

export function TelescopeRecommender({
  onApply,
}: {
  onApply: (preset: TelescopePreset, telescope: Telescope) => void
}) {
  const t = useT()
  const [saved] = useState(restoreQuiz)
  const [step, setStep] = useState(saved.step)
  const [answers, setAnswers] = useState<Draft>(saved.answers)

  useEffect(() => saveQuiz({ step, answers }), [step, answers])

  const done = step >= QUESTIONS.length
  const question = QUESTIONS[step]

  const choose = (key: keyof Answers, value: string) => {
    setAnswers((a) => ({ ...a, [key]: value }))
    setStep((s) => s + 1)
  }

  const reset = () => {
    setAnswers({})
    setStep(0)
  }

  const results = done ? recommend(answers as Answers) : []
  const rejected = done ? explainRejected(answers as Answers) : []
  const compareInitial: [string, string] = [
    results[0]?.telescope.id ?? TELESCOPES[0].id,
    results[1]?.telescope.id ?? rejected[0]?.telescope.id ?? TELESCOPES[1].id,
  ]

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-6 flex gap-1.5" aria-hidden>
        {QUESTIONS.map((q, i) => (
          <div key={q.key} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-indigo-500' : 'bg-slate-800'}`} />
        ))}
      </div>

      {!done && question && (
        <section>
          <div className="mb-1 text-sm text-slate-400">
            {t('Питання {n} з {total}', { n: step + 1, total: QUESTIONS.length })}
          </div>
          <h2 className="mb-5 text-2xl font-semibold tracking-tight">{t(question.title)}</h2>
          <div className="grid gap-3">
            {question.options.map((o) => {
              const selected = answers[question.key] === o.value
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => choose(question.key, o.value)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition hover:border-indigo-400 hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-300 ${selected ? 'border-indigo-500 bg-slate-900' : 'border-slate-800 bg-slate-900/50'}`}
                >
                  <o.icon className="size-5 shrink-0 text-indigo-400" />
                  <span>{t(o.label)}</span>
                </button>
              )
            })}
          </div>
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3.5 py-2 text-sm text-slate-300 transition hover:border-indigo-400 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-300"
            >
              <ArrowLeft className="size-4" />
              {t('Назад')}
            </button>
          )}
        </section>
      )}

      {done && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight">
              {results.length > 1 ? t('Рекомендовані телескопи') : t('Рекомендований телескоп')}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStep(QUESTIONS.length - 1)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3.5 py-2 text-sm text-slate-300 transition hover:border-indigo-400 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-300"
              >
                <ArrowLeft className="size-4" />
                {t('Змінити відповіді')}
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-400 hover:text-slate-200"
              >
                <RotateCcw className="size-4" />
                {t('Почати спочатку')}
              </button>
            </div>
          </div>
          {results.map((r, i) => (
            <ResultCard key={r.telescope.id} rec={r} best={i === 0} onApply={onApply} />
          ))}

          <aside className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-300">
            <p>
              {t('Підбір — орієнтир для початківця за спрощеною моделлю, а не експертний висновок. Перед купівлею прочитайте огляди конкретної моделі.')}{' '}
              <a href="#/method" className="text-indigo-300 underline hover:text-indigo-200">
                {t('Як працює підбір')}
              </a>
            </p>
            <p className="text-amber-300">{t('Безпека: ніколи не дивіться на Сонце в телескоп без сертифікованого сонячного фільтра на об’єктиві.')}</p>
          </aside>

          {rejected.length > 0 && (
            <details className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <summary className="cursor-pointer text-sm font-medium text-slate-200">{t('Чому не інші телескопи з каталогу')}</summary>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                {rejected.map((r) => (
                  <li key={r.telescope.id}>
                    <span className="font-medium text-slate-200">{t(r.telescope.name)}</span> · {r.match}% — {r.reason}
                  </li>
                ))}
              </ul>
            </details>
          )}

          <TelescopeCompare key={compareInitial.join()} initial={compareInitial} />
        </section>
      )}
    </div>
  )
}

