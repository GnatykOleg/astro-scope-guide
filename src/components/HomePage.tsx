import { msg } from '../i18n/translate'
import { ArrowRight, BookOpen, Compass, Eye, Moon, Telescope } from 'lucide-react'
import { useT } from '../i18n/context'

interface Props {
  onOpenSimulator: () => void
  onOpenRecommender: () => void
  onOpenTonight: () => void
  onOpenLearn: () => void
}

const STEPS = [
  msg('Дайте відповіді на три питання: де спостерігаєте, що хочете бачити й скільки готові налаштовувати.'),
  msg('Отримайте один-два телескопи з поясненням, плюсами, мінусами та орієнтовною ціною.'),
  msg('Перевірте вибір у симуляторі: побачите Місяць, планети чи туманність так, як їх покаже окуляр.'),
]

export function HomePage({ onOpenSimulator, onOpenRecommender, onOpenTonight, onOpenLearn }: Props) {
  const t = useT()
  const card =
    'group flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-left transition hover:border-indigo-500/60 hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300'

  return (
    <div className="mx-auto w-full max-w-4xl py-6">
      <div className="text-center">
        <Telescope className="mx-auto size-12 text-indigo-400" />
        <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">astro-scope-guide</h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-400">
          {t('Допоможемо обрати перший телескоп і покажемо, що саме ви побачите в окуляр за вашого неба.')}
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <button type="button" onClick={onOpenRecommender} className={card}>
          <Compass className="size-8 text-indigo-400" />
          <h3 className="mt-4 text-xl font-semibold">{t('Підбір телескопа')}</h3>
          <p className="mt-2 flex-1 text-sm text-slate-400">
            {t('Три питання про місце, ціль і складність налаштування. У відповідь: підходящі варіанти з характеристиками, фото та орієнтовною ціною.')}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-indigo-300 group-hover:text-indigo-200">
            {t('Підібрати телескоп')}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </span>
        </button>

        <button type="button" onClick={onOpenSimulator} className={card}>
          <Eye className="size-8 text-indigo-400" />
          <h3 className="mt-4 text-xl font-semibold">{t('Симулятор окуляра')}</h3>
          <p className="mt-2 flex-1 text-sm text-slate-400">
            {t('Змінюйте апертуру, фокус, окуляр і небо за шкалою Бортла та дивіться на зорі, планети чи туманності у колі окуляра.')}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-indigo-300 group-hover:text-indigo-200">
            {t('Відкрити симулятор')}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </span>
        </button>

        <button type="button" onClick={onOpenTonight} className={card}>
          <Moon className="size-8 text-indigo-400" />
          <h3 className="mt-4 text-xl font-semibold">{t('Що видно сьогодні')}</h3>
          <p className="mt-2 flex-1 text-sm text-slate-400">
            {t('Оберіть місто й дату: покажемо, які планети, Місяць і туманності високо над горизонтом цього вечора.')}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-indigo-300 group-hover:text-indigo-200">
            {t('Що дивитися')}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </span>
        </button>

        <button type="button" onClick={onOpenLearn} className={card}>
          <BookOpen className="size-8 text-indigo-400" />
          <h3 className="mt-4 text-xl font-semibold">{t('Довідник')}</h3>
          <p className="mt-2 flex-1 text-sm text-slate-400">
            {t('З чого почати, чек-лист першої ночі, юстування рефлектора й словник термінів.')}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-indigo-300 group-hover:text-indigo-200">
            {t('Відкрити довідник')}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </span>
        </button>
      </div>

      <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h3 className="text-sm font-medium uppercase tracking-wider text-slate-400">{t('Як це працює')}</h3>
        <ol className="mt-4 space-y-3">
          {STEPS.map((text, i) => (
            <li key={text} className="flex gap-3 text-sm text-slate-300">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-medium text-indigo-200">
                {i + 1}
              </span>
              {t(text)}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-slate-400">
          {t('Незнайомі терміни, як-от апертура чи шкала Бортла, пояснює значок «i» поруч із ними.')}
        </p>
      </section>
    </div>
  )
}
