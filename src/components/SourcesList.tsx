import { SKY_OBJECTS } from '../data/skyObjects'
import { TELESCOPE_PHOTOS } from '../data/telescopePhotos'

interface Credit {
  title: string
  author: string | null
  license: string
  licenseUrl: string | null
  page: string
}

const SKY: Credit[] = SKY_OBJECTS.flatMap((o) =>
  o.image ? [{ title: o.name, author: o.image.author, license: o.image.license, licenseUrl: o.image.licenseUrl, page: o.image.page }] : [],
)

const TELESCOPES: Credit[] = Object.values(TELESCOPE_PHOTOS).flatMap((photos) =>
  photos.map((p) => ({ title: p.caption, author: p.author, license: p.license, licenseUrl: p.licenseUrl, page: p.page })),
)

const LIBRARIES = [
  ['React', 'MIT', 'https://react.dev'],
  ['Vite', 'MIT', 'https://vite.dev'],
  ['Tailwind CSS', 'MIT', 'https://tailwindcss.com'],
  ['lucide-react', 'ISC', 'https://lucide.dev'],
  ['astronomy-engine', 'MIT', 'https://github.com/cosinekitty/astronomy'],
] as const

const link = 'underline hover:text-slate-200'

function CreditList({ items }: { items: Credit[] }) {
  return (
    <ul className="space-y-2 text-sm text-slate-300">
      {items.map((c) => (
        <li key={c.page + c.title}>
          <span className="text-slate-100">{c.title}</span>
          {' — '}
          <a href={c.page} target="_blank" rel="noopener noreferrer" className={link}>
            {c.author ?? 'Wikimedia Commons'}
          </a>
          {', '}
          {c.licenseUrl ? (
            <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className={link}>
              {c.license}
            </a>
          ) : (
            c.license
          )}
        </li>
      ))}
    </ul>
  )
}

/** Credits for every photo and library used, plus notes on how the data was estimated. */
export function SourcesList() {
  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="mb-2 font-medium text-slate-100">Знімки неба</h3>
        <CreditList items={SKY} />
      </section>
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="mb-2 font-medium text-slate-100">Фото телескопів</h3>
        <CreditList items={TELESCOPES} />
      </section>
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="mb-2 font-medium text-slate-100">Бібліотеки</h3>
        <ul className="space-y-1 text-sm text-slate-300">
          {LIBRARIES.map(([name, license, url]) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer" className={link}>
                {name}
              </a>
              , {license}
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-300">
        <h3 className="mb-2 font-medium text-slate-100">Про точність даних</h3>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Фото взято з Wikimedia Commons лише під вільними ліцензіями; авторство показується в інтерфейсі.</li>
          <li>Положення Місяця, планет і висоти об’єктів обчислює astronomy-engine; координати туманностей і скупчень — каталожні.</li>
          <li>Кутовий масштаб деяких знімків (M42, M45, Подвійне скупчення, M57) оцінено за відстанями між зорями на фото.</li>
          <li>Шкалу Бортла для міст оцінено приблизно для центру міста; це не дані карт світлового забруднення.</li>
          <li>Вагу, габарити та ціни телескопів оцінено за типовими комплектаціями; ціни показуються з роком і мають лише орієнтовний сенс.</li>
        </ul>
      </section>
    </div>
  )
}
