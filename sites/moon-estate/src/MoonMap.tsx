import { useMemo, useState } from 'react'
import { DISCS, blob, craters, fmt, type Listing } from './estate'

interface Props {
  listings: Listing[]
  visible: Set<string>
  selected: string | null
  onSelect: (id: string) => void
}

const MARIA = [
  { x: 205, y: 200, r: 62, seed: 11, name: 'Mare Opulentum' },
  { x: 290, y: 300, r: 44, seed: 23, name: 'The Gouda Rille' },
  { x: 130, y: 175, r: 34, seed: 37, name: 'Sinus Hush' },
  { x: 300, y: 150, r: 30, seed: 41, name: '' },
]

/** A survey chart of both faces of the Moon, with craters drawn from a seed and a pin for every residence. */
export default function MoonMap({ listings, visible, selected, onSelect }: Props) {
  const [hover, setHover] = useState<string | null>(null)
  const [near, far] = DISCS
  const nearCraters = useMemo(() => craters(near, 90, 7), [near])
  const farCraters = useMemo(() => craters(far, 120, 99), [far])
  const focus = listings.find((l) => l.id === (hover ?? selected))

  return (
    <div className="moon-map">
      <svg viewBox="0 0 880 470" width="100%" role="img" aria-label="Map of the Moon with property pins">
        <defs>
          <radialGradient id="lunar-near" cx="0.42" cy="0.38" r="0.7">
            <stop offset="0" stopColor="#f3f4f6" />
            <stop offset="0.7" stopColor="#a1a1aa" />
            <stop offset="1" stopColor="#52525b" />
          </radialGradient>
          <radialGradient id="lunar-far" cx="0.55" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#e4e4e7" />
            <stop offset="0.75" stopColor="#8b8b94" />
            <stop offset="1" stopColor="#3f3f46" />
          </radialGradient>
          <radialGradient id="crater-floor" cx="0.38" cy="0.38" r="0.75">
            <stop offset="0" stopColor="#3f3f46" stopOpacity="0.7" />
            <stop offset="0.8" stopColor="#52525b" stopOpacity="0.35" />
            <stop offset="1" stopColor="#52525b" stopOpacity="0" />
          </radialGradient>
          <clipPath id="clip-near"><circle cx={near.cx} cy={near.cy} r={near.r} /></clipPath>
          <clipPath id="clip-far"><circle cx={far.cx} cy={far.cy} r={far.r} /></clipPath>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* Earth, for scale (not to scale) */}
        <g className="map-earth">
          <circle cx="32" cy="36" r="16" fill="#d4d4d8" opacity="0.9" />
          <path d="M22,30 q6,-6 12,0 q4,5 8,2" stroke="#52525b" fill="none" strokeWidth="2" />
          <line x1="50" y1="44" x2={near.cx - 120} y2={near.cy - 140} stroke="#a1a1aa" strokeDasharray="2 5" />
          <text x="58" y="30" className="map-small">Earth · 384,400 km · not to scale</text>
        </g>

        {[near, far].map((d) => (
          <circle key={d.side} cx={d.cx} cy={d.cy} r={d.r + 8} fill="#e5e7eb" opacity="0.12" filter="url(#glow)" />
        ))}

        <g clipPath="url(#clip-near)">
          <circle cx={near.cx} cy={near.cy} r={near.r} fill="url(#lunar-near)" />
          {MARIA.map((m) => <path key={m.seed} d={blob(m.x, m.y, m.r, m.seed)} fill="#52525b" opacity="0.45" />)}
          {nearCraters.map((c, i) => <CraterMark key={i} {...c} />)}
          {[-0.6, -0.3, 0, 0.3, 0.6].map((t) => (
            <ellipse key={t} cx={near.cx} cy={near.cy + t * near.r} rx={near.r * Math.sqrt(1 - t * t)} ry={4} fill="none" stroke="#18181b" strokeOpacity="0.12" />
          ))}
        </g>
        <g clipPath="url(#clip-far)">
          <circle cx={far.cx} cy={far.cy} r={far.r} fill="url(#lunar-far)" />
          {farCraters.map((c, i) => <CraterMark key={i} {...c} />)}
          <path d={`M${far.cx - far.r},${far.cy - 40} Q${far.cx},${far.cy - 90} ${far.cx + far.r},${far.cy - 20}`} stroke="#18181b" strokeOpacity="0.15" fill="none" />
        </g>

        {MARIA.filter((m) => m.name).map((m) => (
          <text key={m.name} x={m.x} y={m.y + m.r * 0.55} className="map-label" textAnchor="middle">{m.name}</text>
        ))}

        <text x={near.cx} y={near.cy + near.r + 30} textAnchor="middle" className="map-heading">NEAR SIDE</text>
        <text x={near.cx} y={near.cy + near.r + 46} textAnchor="middle" className="map-small">faces Earth, constantly, a bit intensely</text>
        <text x={far.cx} y={far.cy + far.r + 30} textAnchor="middle" className="map-heading">FAR SIDE</text>
        <text x={far.cx} y={far.cy + far.r + 46} textAnchor="middle" className="map-small">faces away from everyone, on purpose</text>

        {listings.map((l) => {
          const on = visible.has(l.id)
          const active = selected === l.id
          return (
            <g
              key={l.id}
              className={`pin${on ? '' : ' pin-off'}${active ? ' pin-active' : ''}`}
              transform={`translate(${l.x} ${l.y})`}
              onClick={() => on && onSelect(l.id)}
              onMouseEnter={() => setHover(l.id)}
              onMouseLeave={() => setHover(null)}
              role="button"
              tabIndex={on ? 0 : -1}
              aria-label={`${l.name}, ${fmt(l.price)} wheels`}
              onKeyDown={(e) => { if (on && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(l.id) } }}
            >
              {active && <circle r="16" className="pin-pulse" />}
              <path d="M0,0 L-8,-14 A9,9 0 1 1 8,-14 Z" className="pin-body" />
              <circle cy="-17" r="3.4" className="pin-dot" />
            </g>
          )
        })}

        {focus && visible.has(focus.id) && (
          <g transform={`translate(${Math.min(focus.x + 12, 700)} ${focus.y - 58})`} className="pin-flag" pointerEvents="none">
            <rect width="168" height="40" rx="2" />
            <text x="10" y="17" className="flag-name">{focus.name.length > 24 ? `${focus.name.slice(0, 23)}…` : focus.name}</text>
            <text x="10" y="32" className="flag-price">{fmt(focus.price)} wheels · {focus.area}</text>
          </g>
        )}
      </svg>
    </div>
  )
}

function CraterMark({ x, y, r, shade }: { x: number; y: number; r: number; shade: number }) {
  return (
    <g className="crater">
      <circle cx={x} cy={y} r={r} fill="url(#crater-floor)" opacity={0.6 + shade * 0.4} />
      <path d={`M${x - r * 0.5},${y + r * 0.87} A${r},${r} 0 0 0 ${x + r * 0.87},${y - r * 0.5}`} stroke="#fafafa" strokeOpacity="0.55" strokeWidth={Math.max(0.6, r / 10)} fill="none" />
      <path d={`M${x + r * 0.5},${y - r * 0.87} A${r},${r} 0 0 0 ${x - r * 0.87},${y + r * 0.5}`} stroke="#27272a" strokeOpacity="0.4" strokeWidth={Math.max(0.6, r / 12)} fill="none" />
    </g>
  )
}
