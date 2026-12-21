import type { ReactNode } from 'react'
import { DESIGN_LABELS, type TelescopeDesign } from '../data/telescopes'

const C = {
  tube: '#e2e8f0',
  tubeShade: '#94a3b8',
  dark: '#1e293b',
  darker: '#0f172a',
  line: '#475569',
  accent: '#818cf8',
  accentDark: '#4f46e5',
  glass: '#a5b4fc',
  metal: '#64748b',
  wood: '#b45309',
  woodDark: '#78350f',
  ground: '#334155',
}

/** Труба: усе малюється горизонтально (спрямоване вправо) і обертається навколо шарніра. */
function Tube({ pivot, angle, children }: { pivot: [number, number]; angle: number; children: ReactNode }) {
  return <g transform={`rotate(${angle} ${pivot[0]} ${pivot[1]})`}>{children}</g>
}

function Ground() {
  return <line x1="20" y1="152" x2="220" y2="152" stroke={C.ground} strokeWidth="2" strokeLinecap="round" />
}

function Tripod({ top, spread = 46 }: { top: [number, number]; spread?: number }) {
  const [x, y] = top
  return (
    <g stroke={C.metal} strokeWidth="3.5" strokeLinecap="round">
      <line x1={x} y1={y} x2={x - spread} y2="151" />
      <line x1={x} y1={y} x2={x + spread} y2="151" />
      <line x1={x} y1={y} x2={x + 6} y2="151" stroke={C.tubeShade} />
      <line x1={x - spread * 0.55} y1={y + (151 - y) * 0.6} x2={x + spread * 0.55} y2={y + (151 - y) * 0.6} strokeWidth="2" stroke={C.line} />
    </g>
  )
}

function Refractor() {
  const pivot: [number, number] = [120, 96]
  return (
    <>
      <Ground />
      <Tripod top={[120, 106]} />
      {/* голова монтування */}
      <rect x="112" y="98" width="16" height="12" rx="3" fill={C.metal} stroke={C.line} />
      <Tube pivot={pivot} angle={-30}>
        {/* труба */}
        <rect x="64" y="88" width="124" height="16" rx="3" fill={C.tube} stroke={C.line} />
        <rect x="64" y="88" width="124" height="5" rx="2" fill="#fff" opacity="0.5" />
        {/* бленда */}
        <rect x="188" y="85" width="26" height="22" rx="3" fill={C.tubeShade} stroke={C.line} />
        <ellipse cx="214" cy="96" rx="3" ry="11" fill={C.glass} stroke={C.accentDark} />
        {/* фокусер, діагональ і окуляр */}
        <rect x="52" y="90" width="14" height="12" rx="2" fill={C.dark} stroke={C.line} />
        <rect x="42" y="92" width="10" height="8" rx="1" fill={C.metal} />
        <rect x="42" y="100" width="8" height="18" rx="1.5" fill={C.accent} stroke={C.accentDark} />
        {/* шукач */}
        <rect x="108" y="74" width="40" height="8" rx="3" fill={C.dark} stroke={C.line} />
        <rect x="116" y="82" width="4" height="6" fill={C.metal} />
        <rect x="136" y="82" width="4" height="6" fill={C.metal} />
        {/* лінза-кільця */}
        <line x1="150" y1="88" x2="150" y2="104" stroke={C.line} />
        <line x1="170" y1="88" x2="170" y2="104" stroke={C.line} />
      </Tube>
    </>
  )
}

function Newtonian() {
  const pivot: [number, number] = [112, 92]
  return (
    <>
      <Ground />
      <Tripod top={[104, 128]} spread={44} />
      {/* екваторіальна голова: вісь RA під кутом широти */}
      <g transform="rotate(-48 104 120)">
        <rect x="92" y="96" width="24" height="34" rx="4" fill={C.metal} stroke={C.line} />
        <rect x="98" y="104" width="12" height="18" rx="2" fill={C.dark} />
      </g>
      {/* вісь противаги й вантаж */}
      <line x1="112" y1="98" x2="150" y2="132" stroke={C.tubeShade} strokeWidth="4" strokeLinecap="round" />
      <rect x="143" y="128" width="16" height="12" rx="2" fill={C.metal} stroke={C.line} transform="rotate(42 151 134)" />
      <circle cx="112" cy="94" r="7" fill={C.dark} stroke={C.accent} strokeWidth="2" />
      <Tube pivot={pivot} angle={-38}>
        {/* відкрита труба */}
        <rect x="54" y="80" width="140" height="24" rx="4" fill={C.tube} stroke={C.line} />
        <rect x="54" y="80" width="140" height="6" rx="3" fill="#fff" opacity="0.5" />
        {/* кільця */}
        <rect x="92" y="77" width="6" height="30" rx="2" fill={C.metal} />
        <rect x="150" y="77" width="6" height="30" rx="2" fill={C.metal} />
        {/* комірка головного дзеркала */}
        <rect x="46" y="80" width="10" height="24" rx="2" fill={C.dark} stroke={C.line} />
        {/* розтяжки й вторинне дзеркало */}
        <line x1="194" y1="80" x2="194" y2="104" stroke={C.line} strokeWidth="1.5" />
        <line x1="194" y1="80" x2="180" y2="92" stroke={C.line} strokeWidth="1" />
        <line x1="194" y1="104" x2="180" y2="92" stroke={C.line} strokeWidth="1" />
        <ellipse cx="180" cy="92" rx="3" ry="7" fill={C.glass} stroke={C.accentDark} transform="rotate(20 180 92)" />
        {/* фокусер зверху й окуляр */}
        <rect x="170" y="70" width="14" height="10" rx="2" fill={C.dark} stroke={C.line} />
        <rect x="173" y="58" width="8" height="12" rx="1.5" fill={C.accent} stroke={C.accentDark} />
        {/* шукач */}
        <rect x="104" y="68" width="36" height="8" rx="3" fill={C.dark} stroke={C.line} />
        <rect x="112" y="76" width="4" height="5" fill={C.metal} />
        <rect x="128" y="76" width="4" height="5" fill={C.metal} />
      </Tube>
    </>
  )
}

function Dobsonian() {
  const pivot: [number, number] = [125, 88]
  return (
    <>
      <Ground />
      {/* коробка-основа */}
      <ellipse cx="121" cy="151" rx="48" ry="4" fill={C.woodDark} />
      <rect x="78" y="138" width="86" height="12" rx="3" fill={C.wood} stroke={C.woodDark} strokeWidth="1.5" />
      {/* бокові стійки з півколами під цапфи */}
      <path d="M80 138 L92 90 L110 90 L110 138 Z" fill={C.wood} stroke={C.woodDark} strokeWidth="1.5" />
      <path d="M140 138 L140 90 L158 90 L164 138 Z" fill={C.wood} stroke={C.woodDark} strokeWidth="1.5" />
      <Tube pivot={pivot} angle={-55}>
        {/* масивна труба */}
        <rect x="68" y="70" width="112" height="36" rx="5" fill={C.tube} stroke={C.line} />
        <rect x="68" y="70" width="112" height="8" rx="4" fill="#fff" opacity="0.5" />
        {/* задня частина */}
        <rect x="60" y="70" width="10" height="36" rx="2" fill={C.dark} stroke={C.line} />
        {/* передній отвір і вторинне дзеркало */}
        <ellipse cx="180" cy="88" rx="3" ry="18" fill={C.darker} stroke={C.line} />
        <line x1="180" y1="70" x2="180" y2="106" stroke={C.line} strokeWidth="1" />
        <ellipse cx="170" cy="88" rx="3" ry="8" fill={C.glass} stroke={C.accentDark} />
        {/* фокусер і окуляр */}
        <rect x="156" y="58" width="14" height="12" rx="2" fill={C.dark} stroke={C.line} />
        <rect x="159" y="46" width="8" height="12" rx="1.5" fill={C.accent} stroke={C.accentDark} />
        {/* шукач */}
        <rect x="92" y="60" width="32" height="8" rx="3" fill={C.dark} stroke={C.line} />
        <rect x="98" y="68" width="4" height="4" fill={C.metal} />
        <rect x="114" y="68" width="4" height="4" fill={C.metal} />
        {/* цапфа */}
        <circle cx="125" cy="88" r="12" fill={C.dark} stroke={C.accent} strokeWidth="2" />
        <circle cx="125" cy="88" r="4" fill={C.accent} />
      </Tube>
    </>
  )
}

function Maksutov() {
  const pivot: [number, number] = [120, 96]
  return (
    <>
      <Ground />
      <Tripod top={[120, 106]} />
      <rect x="112" y="98" width="16" height="12" rx="3" fill={C.metal} stroke={C.line} />
      <Tube pivot={pivot} angle={-28}>
        {/* зворотний бік: короткий і товстий корпус */}
        <rect x="76" y="78" width="92" height="36" rx="12" fill={C.tube} stroke={C.line} />
        <rect x="76" y="78" width="92" height="9" rx="6" fill="#fff" opacity="0.5" />
        <rect x="76" y="94" width="92" height="4" fill={C.accent} opacity="0.65" />
        {/* задня комірка, фокусувальна ручка, діагональ, окуляр */}
        <rect x="64" y="88" width="14" height="16" rx="3" fill={C.dark} stroke={C.line} />
        <circle cx="62" cy="96" r="7" fill={C.metal} stroke={C.line} />
        <circle cx="62" cy="96" r="2.5" fill={C.dark} />
        <rect x="46" y="90" width="14" height="12" rx="2" fill={C.dark} stroke={C.line} />
        <rect x="38" y="100" width="9" height="18" rx="1.5" fill={C.accent} stroke={C.accentDark} />
        {/* меніскова коректор-пластина з центральною плямою */}
        <ellipse cx="168" cy="96" rx="5" ry="19" fill={C.glass} stroke={C.accentDark} strokeWidth="1.5" />
        <circle cx="168" cy="96" r="5" fill={C.darker} stroke={C.accentDark} />
        {/* кріплення типу ластівчин хвіст і шукач-червона точка */}
        <rect x="84" y="114" width="76" height="5" rx="2" fill={C.metal} stroke={C.line} />
        <rect x="106" y="66" width="18" height="10" rx="2" fill={C.dark} stroke={C.line} />
        <circle cx="115" cy="71" r="2" fill="#ef4444" />
      </Tube>
    </>
  )
}

const DRAWINGS: Record<TelescopeDesign, () => ReactNode> = {
  refractor: Refractor,
  newtonian: Newtonian,
  dobsonian: Dobsonian,
  maksutov: Maksutov,
}

interface Props {
  design: TelescopeDesign
  className?: string
}

export function TelescopeIllustration({ design, className }: Props) {
  const Drawing = DRAWINGS[design]
  const label = DESIGN_LABELS[design]
  return (
    <svg viewBox="14 26 212 130" role="img" aria-label={label} className={className}>
      <title>{label}</title>
      <Drawing />
    </svg>
  )
}
