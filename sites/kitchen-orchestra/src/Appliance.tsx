import type { ReactNode } from 'react'
import type { InstrumentId } from './kitchen'

// Hand-drawn appliances. Each has googly eyes, because a kitchen with no eyes is just a room.

function Eyes({ x, y, gap = 12, r = 5 }: { x: number; y: number; gap?: number; r?: number }) {
  return (
    <g className="ko-eyes">
      {[x - gap / 2, x + gap / 2].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={y} r={r} fill="#fff" stroke="#1c1917" strokeWidth="1.5" />
          <circle className="ko-pupil" cx={cx + 1} cy={y + 1} r={r * 0.45} fill="#1c1917" />
        </g>
      ))}
    </g>
  )
}

function Mouth({ x, y, w = 10 }: { x: number; y: number; w?: number }) {
  return <path className="ko-mouth" d={`M${x - w / 2} ${y} Q${x} ${y + w * 0.6} ${x + w / 2} ${y}`} fill="none" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" />
}

const ART: Record<InstrumentId, ReactNode> = {
  kettle: (
    <>
      <path d="M22 70 Q18 40 40 34 Q62 40 58 70 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.5" />
      <path d="M56 50 Q70 44 74 30" fill="none" stroke="#0c4a6e" strokeWidth="5" strokeLinecap="round" />
      <path d="M28 36 Q40 14 52 36" fill="none" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" />
      <rect x="35" y="29" width="10" height="6" rx="2" fill="#0c4a6e" />
      <g className="ko-steam">
        <path d="M74 24 q4 -6 0 -10 q-4 -5 0 -10" fill="none" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
      </g>
      <Eyes x={40} y={52} />
      <Mouth x={40} y={61} />
    </>
  ),
  timer: (
    <>
      <ellipse cx="40" cy="46" rx="22" ry="27" fill="#fde047" stroke="#713f12" strokeWidth="2.5" />
      <path d="M18 44 Q40 52 62 44" fill="none" stroke="#713f12" strokeWidth="2" />
      <g className="ko-dial">
        <line x1="40" y1="44" x2="40" y2="26" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
      </g>
      <circle cx="40" cy="44" r="3" fill="#713f12" />
      <Eyes x={40} y={56} gap={11} r={4.5} />
      <Mouth x={40} y={65} w={8} />
    </>
  ),
  cutlery: (
    <>
      <g transform="rotate(-18 40 44)">
        <rect x="26" y="34" width="5" height="40" rx="2.5" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
        <path d="M20 12 v16 q0 8 8.5 8 q8.5 0 8.5 -8 v-16" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
        <path d="M24.5 12 v14 M28.5 12 v14 M32.5 12 v14" stroke="#334155" strokeWidth="1.6" />
      </g>
      <g transform="rotate(18 40 44)">
        <rect x="49" y="36" width="5" height="38" rx="2.5" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
        <ellipse cx="51.5" cy="24" rx="9" ry="13" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
      </g>
      <Eyes x={40} y={46} gap={22} r={5} />
      <Mouth x={40} y={58} w={9} />
    </>
  ),
  pan: (
    <>
      <rect x="54" y="40" width="24" height="7" rx="3.5" fill="#44403c" stroke="#1c1917" strokeWidth="2" />
      <ellipse cx="34" cy="46" rx="28" ry="20" fill="#57534e" stroke="#1c1917" strokeWidth="2.5" />
      <ellipse cx="34" cy="44" rx="22" ry="14" fill="#292524" />
      <path d="M22 44 q4 -10 14 -8 q10 2 8 10 q-2 8 -12 7 q-12 -1 -10 -9" fill="#fff" />
      <circle cx="33" cy="44" r="5" fill="#f59e0b" />
      <g className="ko-steam">
        <path d="M20 24 q3 -5 0 -9 M34 20 q3 -5 0 -9 M48 24 q3 -5 0 -9" fill="none" stroke="#fed7aa" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <Eyes x={34} y={58} gap={12} r={4} />
    </>
  ),
  pot: (
    <>
      <rect x="8" y="42" width="10" height="6" rx="3" fill="#78350f" />
      <rect x="62" y="42" width="10" height="6" rx="3" fill="#78350f" />
      <path d="M14 36 h52 v26 q0 12 -12 12 h-28 q-12 0 -12 -12 Z" fill="#b45309" stroke="#451a03" strokeWidth="2.5" />
      <g className="ko-lid">
        <path d="M10 36 q30 -14 60 0 Z" fill="#d97706" stroke="#451a03" strokeWidth="2.5" />
        <rect x="35" y="22" width="10" height="7" rx="3" fill="#451a03" />
      </g>
      <Eyes x={40} y={52} gap={14} />
      <Mouth x={40} y={63} w={12} />
    </>
  ),
  blender: (
    <>
      <path d="M22 14 h36 l-6 44 h-24 Z" fill="#f5d0fe" fillOpacity="0.8" stroke="#701a75" strokeWidth="2.5" />
      <path className="ko-smoothie" d="M25.5 32 h29 l-3.4 26 h-22 Z" fill="#d946ef" />
      <rect x="20" y="10" width="40" height="6" rx="2" fill="#701a75" />
      <rect x="20" y="58" width="40" height="16" rx="4" fill="#4a044e" />
      <circle cx="40" cy="66" r="4" fill="#f0abfc" />
      <Eyes x={40} y={40} gap={12} r={4.5} />
      <Mouth x={40} y={49} w={8} />
    </>
  ),
  fridge: (
    <>
      <rect x="18" y="6" width="44" height="70" rx="6" fill="#ccfbf1" stroke="#134e4a" strokeWidth="2.5" />
      <line x1="18" y1="30" x2="62" y2="30" stroke="#134e4a" strokeWidth="2.5" />
      <rect x="54" y="12" width="3.5" height="12" rx="1.5" fill="#134e4a" />
      <rect x="54" y="36" width="3.5" height="18" rx="1.5" fill="#134e4a" />
      <circle cx="28" cy="16" r="3.5" fill="#f43f5e" />
      <rect x="24" y="60" width="9" height="7" fill="#fde047" transform="rotate(-8 28 63)" />
      <Eyes x={38} y={44} gap={13} />
      <Mouth x={38} y={54} w={10} />
    </>
  ),
  cupboard: (
    <>
      <rect x="12" y="10" width="56" height="62" rx="4" fill="#b45309" stroke="#451a03" strokeWidth="2.5" />
      <g className="ko-door">
        <rect x="16" y="14" width="48" height="54" rx="3" fill="#d97706" stroke="#451a03" strokeWidth="2" />
        <path d="M22 24 q18 4 36 0 M22 40 q18 -4 36 0 M22 56 q18 4 36 0" fill="none" stroke="#92400e" strokeWidth="1.4" />
        <circle cx="56" cy="40" r="3" fill="#451a03" />
      </g>
      <Eyes x={36} y={34} gap={14} />
      <Mouth x={36} y={46} w={11} />
    </>
  ),
}

export default function Appliance({ id, size = 80 }: { id: InstrumentId; size?: number }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true" className={`ko-art ko-art-${id}`}>
      {ART[id]}
    </svg>
  )
}
