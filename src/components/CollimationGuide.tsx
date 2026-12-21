import { msg } from '../i18n/translate'
import { COLLIMATION_LABELS, CollimationDiagram, type CollimationState } from './CollimationDiagram'
import { useT } from '../i18n/context'

const STEPS: { title: string; text: string; state: CollimationState }[] = [
  {
    title: msg('1. Вторинне дзеркало по центру'),
    text: msg('Дивіться у фокусер без окуляра. Вторинне (маленьке діагональне) дзеркало має виглядати колом і лежати по центру труби. Якщо воно зміщене, регулюйте його положення вздовж труби та поворот, поки воно не стане по центру.'),
    state: 'secondary',
  },
  {
    title: msg('2. Нахил вторинного дзеркала'),
    text: msg('Гвинтами на вторинному дзеркалі нахиліть його так, щоб відбиття головного дзеркала було видно повністю й центр головного був у центрі поля. Робіть невеликі кроки, змінюючи один гвинт за раз.'),
    state: 'primary',
  },
  {
    title: msg('3. Нахил головного дзеркала'),
    text: msg('Тепер гвинтами на задній частині труби повертайте головне дзеркало, щоб відбиття вторинного (кільце з точкою від окуляра) опинилося точно в центрі. Це кінцева точка юстування.'),
    state: 'aligned',
  },
]

/** Illustrated steps for collimating a Newtonian or Dobsonian. */
export function CollimationGuide() {
  const t = useT()
  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-300">
        {t('Юстування потрібне рефлекторам Ньютона й Добсонам. Максутови й рефрактори зазвичай юстуються на заводі й додаткових дій не вимагають. Схеми нижче показують вигляд крізь фокусер, вони спрощені й не замінюють інструкцію до вашого телескопа.')}
      </p>

      <ol className="space-y-4">
        {STEPS.map((s) => (
          <li key={t(s.title)} className="grid items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4 sm:grid-cols-[10rem_1fr]">
            <figure>
              <CollimationDiagram state={s.state} />
              <figcaption className="mt-1 text-center text-xs text-slate-400">{t(COLLIMATION_LABELS[s.state])}</figcaption>
            </figure>
            <div>
              <h3 className="font-medium text-slate-100">{t(s.title)}</h3>
              <p className="mt-1 text-sm text-slate-300">{t(s.text)}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-300">
        <h3 className="font-medium text-slate-100">{t('Перевірка на зорі')}</h3>
        <p className="mt-1">
          {t('Наведіть телескоп на яскраву зорю й трохи розфокусуйте її. Правильно відюстований телескоп показує симетричні концентричні кільця; якщо зоря «з хвостом» або тінь від вторинного зміщена, повторіть крок 3.')}
        </p>
      </section>

      <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-slate-300">
        <h3 className="font-medium text-amber-300">{t('Обережно')}</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>{t('Ніколи не торкайтеся поверхні дзеркала пальцями й не протирайте її сухою тканиною.')}</li>
          <li>{t('Перед початком позначте положення гвинтів маркером, щоб повернутися до початку.')}</li>
          <li>{t('Крутіть гвинти по чверті обороту, а не навмання.')}</li>
        </ul>
      </section>
    </div>
  )
}
