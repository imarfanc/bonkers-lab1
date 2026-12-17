import { useId, useMemo } from 'react'
import { hash, rng, type Listing } from './estate'

/** Hand-drawn (by code) portrait of a listing: sky, Earth if visible, regolith, and the house itself. */
export default function House({ listing, height = 180 }: { listing: Listing; height?: number }) {
  const uid = useId().replace(/:/g, '')
  const seed = hash(listing.id)
  const stars = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: 34 }, () => ({ x: r() * 320, y: r() * 120, s: r() * 1.2 + 0.3, o: 0.3 + r() * 0.7 }))
  }, [seed])
  const pebbles = useMemo(() => {
    const r = rng(seed + 9)
    return Array.from({ length: 9 }, () => ({ x: r() * 320, y: 160 + r() * 36, rx: 3 + r() * 10 }))
  }, [seed])

  const metal = `metal-${uid}`
  const glass = `glass-${uid}`
  const ground = `ground-${uid}`
  const earth = `earth-${uid}`

  return (
    <svg viewBox="0 0 320 200" width="100%" height={height} preserveAspectRatio="xMidYMid slice" className="house-art" role="img" aria-label={`Illustration of ${listing.name}`}>
      <defs>
        <linearGradient id={metal} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f9fafb" />
          <stop offset="0.45" stopColor="#9ca3af" />
          <stop offset="0.55" stopColor="#d1d5db" />
          <stop offset="1" stopColor="#4b5563" />
        </linearGradient>
        <linearGradient id={glass} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e5e7eb" stopOpacity="0.55" />
          <stop offset="1" stopColor="#6b7280" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={ground} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#9ca3af" />
          <stop offset="1" stopColor="#374151" />
        </linearGradient>
        <radialGradient id={earth} cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#f3f4f6" />
          <stop offset="0.6" stopColor="#9ca3af" />
          <stop offset="1" stopColor="#374151" />
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill="#07080c" />
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />)}
      {listing.earthView !== 'none' && (
        <g transform={listing.earthView === 'full' ? 'translate(258 44)' : 'translate(40 150)'}>
          <circle r="22" fill={`url(#${earth})`} />
          <path d="M-12,-8 q6,-6 12,0 q4,6 10,2 M-16,6 q8,4 14,-2" stroke="#f9fafb" strokeOpacity="0.5" fill="none" strokeWidth="1.6" />
        </g>
      )}
      {listing.style === 'pit' ? (
        <g>
          <path d="M0,120 L70,120 Q110,198 160,198 Q210,198 250,120 L320,120 L320,200 L0,200 Z" fill={`url(#${ground})`} />
          <path d="M70,120 Q110,198 160,198 Q210,198 250,120" fill="none" stroke="#e5e7eb" strokeOpacity="0.4" />
          <line x1="160" y1="40" x2="160" y2="172" stroke="#d1d5db" strokeDasharray="3 4" />
          <rect x="152" y="40" width="16" height="10" fill={`url(#${metal})`} />
          <rect x="136" y="172" width="48" height="22" rx="3" fill={`url(#${metal})`} />
          <rect x="142" y="178" width="12" height="8" fill="#fef9c3" opacity="0.85" />
          <rect x="166" y="178" width="12" height="8" fill="#fef9c3" opacity="0.85" />
          <text x="196" y="186" className="art-note">penthouse ↓</text>
        </g>
      ) : (
        <g>
          <path d="M0,150 Q80,138 160,148 T320,146 L320,200 L0,200 Z" fill={`url(#${ground})`} />
          {pebbles.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={p.rx} ry={p.rx / 3.2} fill="#1f2937" opacity="0.5" />)}
        </g>
      )}
      {listing.style === 'dome' && (
        <g>
          <path d="M90,150 A70,62 0 0 1 230,150 Z" fill={`url(#${glass})`} stroke="#e5e7eb" strokeWidth="2" />
          {[0.2, 0.4, 0.6, 0.8].map((t) => (
            <path key={t} d={`M${90 + 140 * t},150 Q160,${70 - 10 * Math.abs(t - 0.5)} ${160},88`} fill="none" stroke="#e5e7eb" strokeOpacity="0.45" />
          ))}
          <path d="M98,122 Q160,100 222,122" fill="none" stroke="#e5e7eb" strokeOpacity="0.45" />
          <rect x="226" y="132" width="40" height="18" rx="9" fill={`url(#${metal})`} />
          <circle cx="140" cy="132" r="5" fill="#fef3c7" opacity="0.8" />
          <rect x="150" y="130" width="34" height="20" rx="2" fill="#111827" opacity="0.5" />
        </g>
      )}
      {listing.style === 'tower' && (
        <g>
          <rect x="140" y="40" width="40" height="110" fill={`url(#${metal})`} />
          {[48, 66, 84, 102, 120].map((y) => <rect key={y} x="144" y={y} width="32" height="10" fill={`url(#${glass})`} stroke="#f9fafb" strokeOpacity="0.4" />)}
          <path d="M180,60 L232,60 L232,72 L180,72 Z" fill={`url(#${metal})`} />
          <rect x="196" y="48" width="30" height="12" fill={`url(#${glass})`} />
          <line x1="160" y1="40" x2="160" y2="18" stroke="#d1d5db" />
          <circle cx="160" cy="16" r="3" fill="#f9fafb" className="blink" />
          <ellipse cx="160" cy="151" rx="32" ry="4" fill="#111827" opacity="0.6" />
        </g>
      )}
      {listing.style === 'cube' && (
        <g>
          <polygon points="120,90 180,74 220,92 160,110" fill="#f3f4f6" />
          <polygon points="120,90 160,110 160,160 120,142" fill={`url(#${metal})`} />
          <polygon points="160,110 220,92 220,144 160,160" fill="#4b5563" />
          <polygon points="172,122 208,111 208,116 172,127" fill="#fef9c3" opacity="0.8" />
          <line x1="200" y1="82" x2="200" y2="58" stroke="#d1d5db" />
          <path d="M192,60 Q200,52 208,60" fill="none" stroke="#d1d5db" />
        </g>
      )}
      {listing.style === 'cabin' && (
        <g>
          <polygon points="110,150 160,82 210,150" fill={`url(#${metal})`} />
          <polygon points="128,150 160,106 192,150" fill="#1f2937" />
          <circle cx="160" cy="128" r="9" fill={`url(#${glass})`} stroke="#f9fafb" strokeWidth="2" />
          <rect x="184" y="90" width="10" height="24" fill="#6b7280" />
          <text x="198" y="92" className="art-note">no smoke (vacuum)</text>
          <rect x="60" y="138" width="40" height="12" rx="3" fill="#6b7280" opacity="0.7" />
        </g>
      )}
      {listing.style === 'tube' && (
        <g>
          <path d="M60,150 Q60,84 160,84 Q260,84 260,150 Z" fill="#1f2937" stroke="#6b7280" strokeWidth="3" />
          <path d="M100,150 Q100,108 160,108 Q220,108 220,150 Z" fill={`url(#${glass})`} stroke="#e5e7eb" strokeWidth="2" />
          <line x1="160" y1="108" x2="160" y2="150" stroke="#e5e7eb" strokeOpacity="0.5" />
          <circle cx="140" cy="132" r="4" fill="#fef3c7" opacity="0.9" />
          <circle cx="180" cy="132" r="4" fill="#fef3c7" opacity="0.9" />
        </g>
      )}
    </svg>
  )
}
