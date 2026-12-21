import { msg } from '../i18n/translate'
import { ArrowRight } from 'lucide-react'
import { useT } from '../i18n/context'

type Section = 'recommender' | 'simulator' | 'tonight'

const FIRST_TARGETS = [
  [msg('Місяць'), msg('Найпростіша ціль: кратери й гори видно навіть у маленький телескоп.')],
  [msg('Юпітер'), msg('Смуги хмар і чотири яскраві супутники, що змінюють положення за ніч.')],
  [msg('Сатурн'), msg('Кільця видно вже при 30–40×, і зазвичай це справляє сильне враження.')],
  [msg('Плеяди (M45)'), msg('Велике яскраве скупчення, що чудово виглядає в ширококутний окуляр.')],
  [msg('Туманність Оріона (M42)'), msg('Одна з найяскравіших туманностей неба, її видно навіть з міста.')],
  [msg('Кулясте скупчення M13'), msg('Кулька зі сотень тисяч зір: на темному небі розсипається на окремі зорі.')],
] as const

const MISTAKES = [
  msg('Купувати телескоп за гучним збільшенням на коробці («500×»): корисна межа близько 2× апертури в міліметрах.'),
  msg('Дивитися крізь вікно: скло й тепле повітря з кімнати псують зображення, виходьте надвір.'),
  msg('Починати з великого збільшення: спершу знайдіть об’єкт широким окуляром, а вже потім збільшуйте.'),
  msg('Чекати кольорових знімків Hubble: оком більшість туманностей і галактик виглядають сірими плямами.'),
  msg('Не дати телескопу охолонути: перші 30 хвилин картинка «пливе».'),
  msg('Дивитися на Сонце без сертифікованого сонячного фільтра на об’єктиві: це назавжди пошкоджує зір.'),
]

/** Short orientation guide for someone about to buy or use a first telescope. */
export function StartGuide({ onOpen }: { onOpen: (section: Section) => void }) {
  const t = useT()
  const link =
    'inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-200 transition hover:border-indigo-400 hover:text-indigo-200'

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="font-medium text-slate-100">{t('Три кроки на старті')}</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-300">
          <li>
            {t('Дізнайтеся, який телескоп вам підходить.')}{' '}
            <button type="button" onClick={() => onOpen('recommender')} className={link}>
              {t('Підбір телескопа')} <ArrowRight className="size-4" />
            </button>
          </li>
          <li>
            {t('Подивіться, що покаже окуляр за вашого неба й збільшення.')}{' '}
            <button type="button" onClick={() => onOpen('simulator')} className={link}>
              {t('Симулятор окуляра')} <ArrowRight className="size-4" />
            </button>
          </li>
          <li>
            {t('Оберіть вечір і ціль на сьогодні.')}{' '}
            <button type="button" onClick={() => onOpen('tonight')} className={link}>
              {t('Що видно сьогодні')} <ArrowRight className="size-4" />
            </button>
          </li>
        </ol>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="font-medium text-slate-100">{t('З чого почати дивитися')}</h3>
        <ul className="mt-2 space-y-2 text-sm text-slate-300">
          {FIRST_TARGETS.map(([name, text]) => (
            <li key={name}>
              <span className="font-medium text-slate-100">{t(name)}.</span> {t(text)}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="font-medium text-slate-100">{t('Типові помилки новачків')}</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-300">
          {MISTAKES.map((m) => (
            <li key={m}>{t(m)}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
