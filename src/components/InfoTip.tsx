import { useEffect, useId, useRef, useState } from 'react'
import { Info } from 'lucide-react'
import { GLOSSARY, type GlossaryKey } from '../data/glossary'
import { useT } from '../i18n/context'

const WIDTH = 272
const SCROLL_GRACE_MS = 300

/** Info icon with a term explanation; opens on hover, focus or tap and closes on Esc. */
export function InfoTip({ term }: { term: GlossaryKey }) {
  const t = useT()
  const { title, text } = GLOSSARY[term]
  const id = useId()
  const ref = useRef<HTMLButtonElement>(null)
  const openedAt = useRef(0)
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number } | null>(null)

  const open = () => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    openedAt.current = performance.now()
    const left = Math.min(Math.max(8, r.left - 8), window.innerWidth - WIDTH - 8)
    // flip above the icon when there is no room below
    const above = r.bottom + 190 > window.innerHeight
    setPos(above ? { bottom: window.innerHeight - r.top + 8, left } : { top: r.bottom + 8, left })
  }
  const close = () => setPos(null)

  useEffect(() => {
    if (!pos) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    // focusing an off-screen icon scrolls the page; that scroll must not close the tip it just opened
    const onScroll = () => performance.now() - openedAt.current > SCROLL_GRACE_MS && close()
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', close)
    }
  }, [pos])

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={t('Що таке: {title}', { title: t(title) })}
        aria-describedby={pos ? id : undefined}
        aria-expanded={pos !== null}
        onClick={() => (pos ? close() : open())}
        onMouseEnter={open}
        onMouseLeave={close}
        onFocus={open}
        onBlur={close}
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full align-middle text-slate-400 transition hover:text-indigo-300 focus-visible:text-indigo-300 focus-visible:outline-2 focus-visible:outline-indigo-300"
      >
        <Info className="size-3.5" />
      </button>
      {pos && (
        <div
          id={id}
          role="tooltip"
          style={{ top: pos.top, bottom: pos.bottom, left: pos.left, width: WIDTH }}
          className="pointer-events-none fixed z-50 rounded-lg border border-slate-700 bg-slate-900 p-3 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-slate-300 shadow-xl"
        >
          <div className="mb-1 text-sm font-medium text-slate-100">{t(title)}</div>
          {t(text)}
        </div>
      )}
    </>
  )
}
