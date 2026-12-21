import { ExternalLink } from 'lucide-react'
import { RESOURCE_GROUPS } from '../data/resources'
import { useT } from '../i18n/context'

/** Outside tools for weather, light pollution and planning, grouped by purpose. */
export function ResourcesList() {
  const t = useT()
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-400">{t('Зовнішні сайти, які доповнюють застосунок. Вони відкриваються в новій вкладці й не належать нам.')}</p>
      {RESOURCE_GROUPS.map((group) => (
        <section key={group.title} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <h3 className="mb-2 font-medium text-slate-100">{t(group.title)}</h3>
          <ul className="space-y-2.5 text-sm">
            {group.items.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-indigo-300 hover:text-indigo-200">
                  {r.name}
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
                <p className="text-slate-400">{t(r.description)}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
