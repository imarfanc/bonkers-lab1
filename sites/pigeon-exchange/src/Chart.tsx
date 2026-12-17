import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { CANDLE_TICKS, MAX_CANDLES, fmt, type Candle } from './market'

export interface TradeMark { tick: number; side: 'buy' | 'sell'; price: number }

interface Props {
  candles: Candle[]
  mode: 'candles' | 'line'
  marks: TradeMark[]
  sessionOpen: number
  halted: boolean
  sym: string
}

const UP = '#22c55e'
const DOWN = '#f43f5e'

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ w: 600, h: 300 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ w: Math.max(240, Math.round(width)), h: Math.max(180, Math.round(height)) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

export default function Chart({ candles, mode, marks, sessionOpen, halted, sym }: Props) {
  const [ref, { w, h }] = useSize<HTMLDivElement>()
  const [hover, setHover] = useState<{ i: number; y: number } | null>(null)

  const padL = 6
  const padR = 62
  const padT = 10
  const volH = Math.round(h * 0.18)
  const priceBottom = h - volH - 20
  const plotW = w - padL - padR
  const step = plotW / MAX_CANDLES
  const offset = MAX_CANDLES - candles.length

  const { lo, hi, vmax } = useMemo(() => {
    let lo = Infinity
    let hi = -Infinity
    let vmax = 1
    for (const c of candles) {
      lo = Math.min(lo, c.l)
      hi = Math.max(hi, c.h)
      vmax = Math.max(vmax, c.v)
    }
    if (!isFinite(lo)) { lo = 0; hi = 1 }
    const pad = (hi - lo) * 0.08 || hi * 0.01 || 1
    return { lo: lo - pad, hi: hi + pad, vmax }
  }, [candles])

  const x = (i: number) => padL + (i + offset) * step + step / 2
  const y = (p: number) => padT + (1 - (p - lo) / (hi - lo)) * (priceBottom - padT)
  const priceAt = (py: number) => lo + (1 - (py - padT) / (priceBottom - padT)) * (hi - lo)

  const last = candles[candles.length - 1]
  const lastUp = last ? last.c >= sessionOpen : true
  const grid = Array.from({ length: 5 }, (_, k) => lo + ((k + 0.5) / 5) * (hi - lo))

  const linePath = candles.map((c, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(c.c).toFixed(1)}`).join('')
  const areaPath = candles.length ? `${linePath}L${x(candles.length - 1).toFixed(1)},${priceBottom}L${x(0).toFixed(1)},${priceBottom}Z` : ''

  const markGlyphs = marks.flatMap((m, k) => {
    const i = candles.findIndex((c) => m.tick >= c.t && m.tick < c.t + CANDLE_TICKS)
    if (i < 0) return []
    const cx = x(i)
    const buy = m.side === 'buy'
    const cy = buy ? y(candles[i].l) + 12 : y(candles[i].h) - 12
    const pts = buy ? `${cx},${cy - 6} ${cx - 5},${cy + 4} ${cx + 5},${cy + 4}` : `${cx},${cy + 6} ${cx - 5},${cy - 4} ${cx + 5},${cy - 4}`
    return [<polygon key={k} points={pts} fill={buy ? '#38bdf8' : '#f59e0b'} stroke="#0b1220" strokeWidth={1} />]
  })

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - r.left
    const py = e.clientY - r.top
    const i = Math.round((px - padL - step / 2) / step) - offset
    if (i < 0 || i >= candles.length) return setHover(null)
    setHover({ i, y: Math.min(priceBottom, Math.max(padT, py)) })
  }

  const hc = hover ? candles[hover.i] : undefined

  return (
    <div className="chart-box">
      <div className="chart-plot" ref={ref}>
      <svg width={w} height={h} onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label={`${sym} price chart`}>
        <defs>
          <linearGradient id="pgx-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={lastUp ? UP : DOWN} stopOpacity={0.35} />
            <stop offset="1" stopColor={lastUp ? UP : DOWN} stopOpacity={0} />
          </linearGradient>
          <pattern id="pgx-halt" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="14" fill="#f59e0b" opacity="0.12" />
          </pattern>
        </defs>

        {grid.map((g) => (
          <g key={g}>
            <line x1={padL} x2={w - padR} y1={y(g)} y2={y(g)} className="grid-line" />
            <text x={w - padR + 6} y={y(g) + 4} className="axis-label">{fmt(g)}</text>
          </g>
        ))}
        <line x1={padL} x2={w - padR} y1={y(sessionOpen)} y2={y(sessionOpen)} className="open-line" />

        {mode === 'line' ? (
          <>
            <path d={areaPath} fill="url(#pgx-area)" />
            <path d={linePath} fill="none" stroke={lastUp ? UP : DOWN} strokeWidth={2} strokeLinejoin="round" />
          </>
        ) : (
          candles.map((c, i) => {
            const up = c.c >= c.o
            const col = up ? UP : DOWN
            const bw = Math.max(1.5, step * 0.62)
            const top = y(Math.max(c.o, c.c))
            const bh = Math.max(1, Math.abs(y(c.o) - y(c.c)))
            return (
              <g key={c.t}>
                <line x1={x(i)} x2={x(i)} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth={1} />
                <rect x={x(i) - bw / 2} y={top} width={bw} height={bh} fill={up ? 'transparent' : col} stroke={col} strokeWidth={1.2} />
              </g>
            )
          })
        )}

        {candles.map((c, i) => {
          const vh = (c.v / vmax) * volH
          return <rect key={`v${c.t}`} x={x(i) - step * 0.35} y={h - 18 - vh} width={step * 0.7} height={vh} className={c.c >= c.o ? 'vol up' : 'vol down'} />
        })}

        {markGlyphs}

        {last && (
          <g>
            <line x1={padL} x2={w - padR} y1={y(last.c)} y2={y(last.c)} stroke={lastUp ? UP : DOWN} strokeDasharray="3 3" strokeWidth={1} />
            <rect x={w - padR + 2} y={y(last.c) - 9} width={padR - 4} height={18} rx={2} fill={lastUp ? UP : DOWN} />
            <text x={w - padR + 6} y={y(last.c) + 4} className="axis-label last">{fmt(last.c)}</text>
          </g>
        )}

        {hover && hc && (
          <g pointerEvents="none">
            <line x1={x(hover.i)} x2={x(hover.i)} y1={padT} y2={h - 18} className="crosshair" />
            <line x1={padL} x2={w - padR} y1={hover.y} y2={hover.y} className="crosshair" />
            <rect x={w - padR + 2} y={hover.y - 9} width={padR - 4} height={18} rx={2} fill="#334155" />
            <text x={w - padR + 6} y={hover.y + 4} className="axis-label last">{fmt(priceAt(hover.y))}</text>
          </g>
        )}

        {halted && (
          <g pointerEvents="none">
            <rect x={0} y={0} width={w} height={h} fill="url(#pgx-halt)" />
            <text x={w / 2} y={h / 2} textAnchor="middle" className="halt-text">COO-RCUIT BREAKER</text>
            <text x={w / 2} y={h / 2 + 22} textAnchor="middle" className="halt-sub">Trading halted while everyone calms down and eats something</text>
          </g>
        )}
      </svg>
      </div>
      <div className="ohlc">
        {hc ? (
          <>
            <span>T+{hc.t}</span> <span>O {fmt(hc.o)}</span> <span>H {fmt(hc.h)}</span> <span>L {fmt(hc.l)}</span>{' '}
            <span className={hc.c >= hc.o ? 'up' : 'down'}>C {fmt(hc.c)}</span> <span>VOL {hc.v.toLocaleString()}</span>
          </>
        ) : (
          <span className="muted">Hover the chart for OHLC. ▲ your buys · ▼ your sells · dotted line: session open</span>
        )}
      </div>
    </div>
  )
}

export function Sparkline({ data, w = 90, h = 26 }: { data: number[]; w?: number; h?: number }) {
  if (data.length < 2) return <svg width={w} height={h} />
  const lo = Math.min(...data)
  const hi = Math.max(...data)
  const span = hi - lo || 1
  const pts = data.map((v, i) => `${((i / (data.length - 1)) * w).toFixed(1)},${(h - 2 - ((v - lo) / span) * (h - 4)).toFixed(1)}`).join(' ')
  const up = data[data.length - 1] >= data[0]
  return (
    <svg width={w} height={h} className="spark" aria-hidden>
      <polyline points={pts} fill="none" stroke={up ? UP : DOWN} strokeWidth={1.4} />
    </svg>
  )
}
