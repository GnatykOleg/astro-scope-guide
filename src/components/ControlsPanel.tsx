import { SlidersHorizontal } from 'lucide-react'

export function ControlsPanel() {
  return (
    <aside className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-slate-400">
        <SlidersHorizontal className="size-4" />
        Параметри
      </h2>
      <p className="text-sm text-slate-500">
        Тут з’являться налаштування телескопа, окуляра та об’єкта спостереження.
      </p>
    </aside>
  )
}
