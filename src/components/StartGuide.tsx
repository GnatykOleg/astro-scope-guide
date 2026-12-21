import { ArrowRight } from 'lucide-react'

type Section = 'recommender' | 'simulator' | 'tonight'

const FIRST_TARGETS = [
  ['Місяць', 'Найпростіша ціль: кратери й гори видно навіть у маленький телескоп.'],
  ['Юпітер', 'Смуги хмар і чотири яскраві супутники, що змінюють положення за ніч.'],
  ['Сатурн', 'Кільця видно вже при 30–40×, і це майже завжди викликає «вау».'],
  ['Плеяди (M45)', 'Велике яскраве скупчення, що чудово виглядає в ширококутний окуляр.'],
  ['Туманність Оріона (M42)', 'Найяскравіша туманність неба, добре видно навіть з міста.'],
  ['Кулясте скупчення M13', 'Кулька зі сотень тисяч зір: на темному небі розсипається на окремі зорі.'],
] as const

const MISTAKES = [
  'Купувати телескоп за гучним збільшенням на коробці («500×»): корисна межа близько 2× апертури в міліметрах.',
  'Дивитися крізь вікно: скло й тепле повітря з кімнати псують зображення, виходьте надвір.',
  'Починати з великого збільшення: спершу знайдіть об’єкт широким окуляром, а вже потім збільшуйте.',
  'Чекати кольорових знімків Hubble: оком більшість туманностей і галактик виглядають сірими плямами.',
  'Не дати телескопу охолонути: перші 30 хвилин картинка «пливе».',
]

/** Short orientation guide for someone about to buy or use a first telescope. */
export function StartGuide({ onOpen }: { onOpen: (section: Section) => void }) {
  const link =
    'inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-200 transition hover:border-indigo-400 hover:text-indigo-200'

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="font-medium text-slate-100">Три кроки на старті</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-300">
          <li>
            Дізнайтеся, який телескоп вам підходить.{' '}
            <button type="button" onClick={() => onOpen('recommender')} className={link}>
              Підбір телескопа <ArrowRight className="size-4" />
            </button>
          </li>
          <li>
            Подивіться, що покаже окуляр за вашого неба й збільшення.{' '}
            <button type="button" onClick={() => onOpen('simulator')} className={link}>
              Симулятор окуляра <ArrowRight className="size-4" />
            </button>
          </li>
          <li>
            Оберіть вечір і ціль на сьогодні.{' '}
            <button type="button" onClick={() => onOpen('tonight')} className={link}>
              Що видно сьогодні <ArrowRight className="size-4" />
            </button>
          </li>
        </ol>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="font-medium text-slate-100">З чого почати дивитися</h3>
        <ul className="mt-2 space-y-2 text-sm text-slate-300">
          {FIRST_TARGETS.map(([name, text]) => (
            <li key={name}>
              <span className="font-medium text-slate-100">{name}.</span> {text}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="font-medium text-slate-100">Типові помилки новачків</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-300">
          {MISTAKES.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
