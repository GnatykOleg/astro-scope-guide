import { Telescope } from 'lucide-react'
import { ControlsPanel } from './components/ControlsPanel'
import { EyepieceViewport } from './components/EyepieceViewport'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center gap-3 border-b border-slate-800 bg-slate-900/60 px-6 py-4">
        <Telescope className="size-6 text-indigo-400" />
        <h1 className="text-lg font-semibold tracking-tight">Симулятор Окуляра</h1>
      </header>

      <main className="grid flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-[360px_1fr]">
        <ControlsPanel />
        <EyepieceViewport />
      </main>
    </div>
  )
}
