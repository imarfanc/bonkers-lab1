import { memo, useEffect, useRef, useState, type RefObject } from 'react'
import { CATEGORY, fray, type Ticket } from './tickets'

interface Props {
  tickets: Ticket[]
  stability: number
  selectedId: string | null
  onSelect: (id: string) => void
  compact: boolean
}

const HEAL_MS = 1600

function phase(id: string): number {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return h / 97
}

function frayColor(f: number): string {
  if (f < 0.5) return '#22d3ee'
  if (f < 1) return '#fbbf24'
  return '#f87171'
}

function useClock(): number {
  const [clock, setClock] = useState(() => Date.now())
  useEffect(() => {
    let raf = 0
    let last = 0
    const loop = (ts: number) => {
      if (ts - last > 33) {
        last = ts
        setClock(Date.now())
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return clock
}

function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(800)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width]
}

function TimelineGraph({ tickets, stability, selectedId, onSelect, compact }: Props) {
  const clock = useClock()
  const [ref, W] = useWidth<HTMLDivElement>()
  const H = compact ? 120 : 160
  const mid = H / 2
  const s = clock / 1000
  const chaos = (100 - stability) / 100

  const wave = (x: number, offset: number, amp: number) =>
    mid + amp * (Math.sin(x * 0.028 + s * 2 + offset) * 0.6 + Math.sin(x * 0.067 - s * 3.1 + offset * 2) * 0.4)

  const line = (offset: number, amp: number) => {
    const pts: string[] = []
    for (let x = 0; x <= W; x += 8) pts.push(`${x},${wave(x, offset, amp).toFixed(1)}`)
    return pts.join(' ')
  }

  const gridShift = (s * 24) % 40
  const strands = chaos > 0.35 ? [1.7, 3.9, 5.3].slice(0, chaos > 0.7 ? 3 : chaos > 0.5 ? 2 : 1) : []

  return (
    <div ref={ref} className="pd-graph" role="img" aria-label={`Timeline graph. Stability ${Math.round(stability)} percent, ${tickets.filter((t) => t.status === 'open').length} open branches.`}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="pd-main" x1="0" x2="1">
            <stop offset="0" stopColor="#0e7490" />
            <stop offset="0.85" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#e0f2fe" />
          </linearGradient>
          <filter id="pd-glow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {Array.from({ length: Math.ceil(W / 40) + 2 }, (_, i) => (
          <line key={i} x1={i * 40 - gridShift} x2={i * 40 - gridShift} y1={0} y2={H} className="pd-grid" />
        ))}
        {[0.25, 0.75].map((f) => <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} className="pd-grid" />)}

        {strands.map((o) => (
          <polyline key={o} points={line(o, 10 + chaos * 34)} fill="none" stroke="#f87171" strokeOpacity={0.35} strokeWidth={1} strokeDasharray="3 5" />
        ))}
        <polyline points={line(0, chaos * 16)} fill="none" stroke="url(#pd-main)" strokeWidth={3} filter="url(#pd-glow)" />

        {tickets.map((t) => {
          const healing = t.status !== 'open' && t.resolvedAt !== undefined
          const p = healing ? Math.min(1, (clock - (t.resolvedAt ?? clock)) / HEAL_MS) : 0
          const f = healing ? 0.2 : fray(t, clock)
          const ph = phase(t.id)
          const x0 = t.x * W
          const L = t.len * W + 40
          const wob = Math.sin(s * (2 + f * 3) + ph) * f * 7
          const reach = (22 + f * 16) * (1 - p)
          const endY = mid + t.dir * reach + wob
          const color = healing ? (t.status === 'escalated' ? '#a78bfa' : '#34d399') : frayColor(f)
          const d = `M ${x0} ${mid} C ${x0 + L * 0.35} ${mid + wob * 0.3}, ${x0 + L * 0.45} ${endY - wob}, ${x0 + L} ${endY}`
          const selected = t.id === selectedId
          const extra = !healing && f > 1 ? [1, 2] : []
          return (
            <g
              key={t.id}
              className={`pd-branch${selected ? ' is-selected' : ''}`}
              opacity={healing ? 1 - p * 0.9 : 1}
              onClick={() => !healing && onSelect(t.id)}
            >
              <title>{`${t.id}: ${t.subject}`}</title>
              <path d={d} fill="none" stroke="transparent" strokeWidth={16} />
              {extra.map((k) => (
                <path
                  key={k}
                  d={`M ${x0} ${mid} C ${x0 + L * 0.3} ${mid + t.dir * k * 4}, ${x0 + L * 0.5} ${endY + Math.sin(s * 4 + k + ph) * 9 * k}, ${x0 + L * (0.9 + k * 0.05)} ${endY + t.dir * k * 7}`}
                  fill="none"
                  stroke={color}
                  strokeOpacity={0.45}
                  strokeWidth={1}
                  strokeDasharray="2 4"
                />
              ))}
              <path d={d} fill="none" stroke={color} strokeWidth={selected ? 3 : 2} strokeDasharray={f > 1 && !healing ? '6 4' : undefined} />
              {selected && <circle cx={x0 + L} cy={endY} r={11 + Math.sin(s * 5) * 2} fill="none" stroke={color} strokeOpacity={0.6} />}
              <circle cx={x0 + L} cy={endY} r={5} fill="#0b1120" stroke={color} strokeWidth={2} />
              {!compact && (
                <text x={x0 + L + 9} y={endY + 4} className="pd-branch-label">
                  {CATEGORY[t.category].emoji} {t.id}
                </text>
              )}
            </g>
          )
        })}

        <line x1={W - 34} x2={W - 34} y1={8} y2={H - 8} stroke="#38bdf8" strokeOpacity={0.4} strokeDasharray="2 4" />
        <circle cx={W - 34} cy={wave(W - 34, 0, chaos * 16)} r={4 + Math.sin(s * 4) * 1.5} fill="#e0f2fe" filter="url(#pd-glow)" />
        <text x={8} y={H - 8} className="pd-axis">Big Bang (approx.)</text>
        <text x={W - 40} y={14} textAnchor="end" className="pd-axis">now-ish</text>
      </svg>
    </div>
  )
}

export default memo(TimelineGraph)
