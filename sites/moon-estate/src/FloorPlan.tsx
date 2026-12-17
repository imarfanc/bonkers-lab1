import { useMemo } from 'react'
import { floorPlan, hash, rng, type Listing } from './estate'

const W = 400
const H = 260
const PAD = 24

/** A blueprint-style floor plan generated from the listing's id, so the same home always has the same rooms. */
export default function FloorPlan({ listing }: { listing: Listing }) {
  const rooms = useMemo(() => floorPlan(listing, W, H), [listing])
  const doors = useMemo(() => {
    const r = rng(hash(listing.id) + 3)
    return rooms.map((room) => {
      const onTop = room.y > 0 && (room.x === 0 || r() < 0.5)
      if (onTop) return { x: room.x + 10 + r() * Math.max(0, room.w - 34), y: room.y, top: true }
      return { x: room.x, y: room.y + 10 + r() * Math.max(0, room.h - 34), top: false }
    })
  }, [rooms, listing.id])
  const metres = Math.round(Math.sqrt(listing.sqm * (W / H)))

  return (
    <svg viewBox={`${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2 + 10}`} width="100%" className="floor-plan" role="img" aria-label={`Floor plan of ${listing.name}`}>
      <defs>
        <pattern id="fp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20,0 L0,0 0,20" fill="none" stroke="#e5e7eb" strokeOpacity="0.06" />
        </pattern>
      </defs>
      <rect x={-PAD} y={-PAD} width={W + PAD * 2} height={H + PAD * 2 + 10} fill="url(#fp-grid)" />
      {rooms.map((room, i) => {
        const size = Math.max(7, Math.min(12, room.w / (room.name.length * 0.62)))
        const words = room.name.split(' ')
        const twoLines = room.w / (room.name.length * 0.6) < 8 && words.length > 1
        const half = Math.ceil(words.length / 2)
        const lines = twoLines ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [room.name]
        return (
          <g key={i} className="fp-room" style={{ animationDelay: `${i * 70}ms` }}>
            <rect x={room.x} y={room.y} width={room.w} height={room.h} />
            <text x={room.x + room.w / 2} y={room.y + room.h / 2 - (lines.length - 1) * size * 0.6} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: twoLines ? Math.max(7, size * 1.25) : size }}>
              {lines.map((line, j) => <tspan key={j} x={room.x + room.w / 2} dy={j === 0 ? 0 : '1.2em'}>{line}</tspan>)}
            </text>
          </g>
        )
      })}
      {doors.map((d, i) => d.top ? (
        <g key={i} className="fp-door">
          <line x1={d.x} y1={d.y} x2={d.x + 18} y2={d.y} />
          <path d={`M${d.x},${d.y} A18,18 0 0 1 ${d.x + 18},${d.y + 18}`} />
        </g>
      ) : (
        <g key={i} className="fp-door">
          <line x1={d.x} y1={d.y} x2={d.x} y2={d.y + 18} />
          <path d={`M${d.x},${d.y} A18,18 0 0 0 ${d.x + 18},${d.y + 18}`} />
        </g>
      ))}
      <rect x="0" y="0" width={W} height={H} className="fp-outline" />
      <g className="fp-dim">
        <line x1="0" y1={-12} x2={W} y2={-12} />
        <text x={W / 2} y={-15} textAnchor="middle">{metres} m (approx., gravity permitting)</text>
      </g>
      <g transform={`translate(${W - 4} ${H + 22})`} className="fp-dim">
        <text textAnchor="end">↑ N (roughly; compasses do not work here)</text>
      </g>
      <text x="0" y={H + 22} className="fp-dim-text">{listing.sqm} m² · not including the crater</text>
    </svg>
  )
}
