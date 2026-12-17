import { useId } from 'react'
import type { Length, SockLook } from './socks'

const TOP: Record<Length, number> = { ankle: 122, crew: 62, 'knee-high': 8 }

function sockPath(top: number) {
  return `M 62 ${top} L 122 ${top} L 122 160 Q 124 182 146 188 L 172 195 Q 196 202 194 226 Q 192 250 166 250 L 92 250 Q 56 250 58 214 Z`
}

// Hole spots on the leg and foot, used in order
const HOLES: [number, number][] = [
  [100, 222],
  [82, 150],
  [160, 216],
]

/** A generated sock, drawn as SVG. Every sock is unique, like a snowflake but warmer. */
export default function Sock({ look, size = 200, flip = false, wiggle = false }: { look: SockLook; size?: number; flip?: boolean; wiggle?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const top = TOP[look.length]
  const d = sockPath(top)
  const clip = `clip-${uid}`
  const pat = `pat-${uid}`

  return (
    <svg
      viewBox="0 0 220 260"
      width={size}
      height={(size * 260) / 220}
      className={wiggle ? 'sock-wiggle' : undefined}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible' }}
      role="img"
      aria-label={`${look.length} ${look.pattern} sock`}
    >
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
        {look.pattern === 'stripes' && (
          <pattern id={pat} width="20" height="22" patternUnits="userSpaceOnUse">
            <rect width="20" height="9" fill={look.accent} opacity="0.85" />
          </pattern>
        )}
        {look.pattern === 'dots' && (
          <pattern id={pat} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="4" fill={look.accent} opacity="0.9" />
            <circle cx="17" cy="17" r="4" fill={look.accent} opacity="0.9" />
          </pattern>
        )}
        {look.pattern === 'argyle' && (
          <pattern id={pat} width="34" height="44" patternUnits="userSpaceOnUse">
            <path d="M17 0 L34 22 L17 44 L0 22 Z" fill={look.accent} opacity="0.55" />
            <path d="M0 0 L34 44 M34 0 L0 44" stroke={look.accent} strokeWidth="1.5" opacity="0.9" />
          </pattern>
        )}
        {look.pattern === 'zigzag' && (
          <pattern id={pat} width="24" height="24" patternUnits="userSpaceOnUse">
            <polyline points="0,16 6,8 12,16 18,8 24,16" fill="none" stroke={look.accent} strokeWidth="4" opacity="0.9" />
          </pattern>
        )}
      </defs>

      <ellipse cx="124" cy="256" rx="78" ry="6" fill="rgba(60,20,40,0.12)" />
      <path d={d} fill={look.color} />
      <g clipPath={`url(#${clip})`}>
        {look.pattern !== 'plain' && <rect x="0" y="0" width="220" height="260" fill={`url(#${pat})`} />}
        <rect x="58" y={top} width="68" height="20" fill={look.accent} />
        <rect x="58" y={top + 7} width="68" height="3" fill={look.color} opacity="0.5" />
        <circle cx="66" cy="238" r="26" fill={look.accent} />
        <circle cx="194" cy="228" r="26" fill={look.accent} />
        {HOLES.slice(0, look.holes).map(([x, y], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx="7" ry="5" fill="var(--sock-bg, #fff7f2)" />
            <ellipse cx={x} cy={y} rx="7" ry="5" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="1.5" strokeDasharray="2 2" />
          </g>
        ))}
      </g>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="2" />
    </svg>
  )
}
