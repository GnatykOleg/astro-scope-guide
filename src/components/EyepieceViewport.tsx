export function EyepieceViewport() {
  return (
    <section className="flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/40 p-6">
      <div
        role="img"
        aria-label="Поле зору окуляра"
        className="aspect-square w-full max-w-xl rounded-full border-8 border-slate-800 bg-black shadow-[0_0_60px_rgba(99,102,241,0.15)] ring-1 ring-slate-700"
      />
    </section>
  )
}
