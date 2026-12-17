import { useRef, type KeyboardEvent, type PointerEvent } from 'react'

interface KnobProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  hint?: string
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** A stove knob. Drag up or down, or use the arrow keys. */
export default function Knob({ label, value, min, max, step = 1, onChange, format = String, hint }: KnobProps) {
  const drag = useRef<{ y: number; v: number } | null>(null)
  const range = max - min
  const snap = (v: number) => clamp(Math.round(v / step) * step, min, max)
  const angle = -135 + (270 * (value - min)) / range

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, v: value }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const dy = drag.current.y - e.clientY
    onChange(snap(drag.current.v + (dy * range) / 160))
  }
  const end = () => {
    drag.current = null
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = step * Math.max(1, Math.round(range / step / 10))
    const map: Record<string, number> = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: big, PageDown: -big }
    if (e.key in map) {
      e.preventDefault()
      onChange(snap(value + map[e.key]))
    } else if (e.key === 'Home') onChange(min)
    else if (e.key === 'End') onChange(max)
  }

  const ticks = Array.from({ length: 11 }, (_, i) => -135 + i * 27)

  return (
    <div className="ko-knob-wrap" title={hint}>
      <div
        className="ko-knob"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format(value)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          {ticks.map((a) => (
            <line key={a} x1="50" y1="4" x2="50" y2="10" stroke="#57534e" strokeWidth="2" transform={`rotate(${a} 50 50)`} />
          ))}
          <circle cx="50" cy="50" r="36" fill="url(#ko-knob-grad)" stroke="#292524" strokeWidth="2" />
          <g transform={`rotate(${angle} 50 50)`}>
            <rect x="46" y="16" width="8" height="34" rx="4" fill="#1c1917" />
            <circle cx="50" cy="22" r="3" fill="#ea580c" />
          </g>
          <defs>
            <radialGradient id="ko-knob-grad" cx="38%" cy="32%" r="75%">
              <stop offset="0" stopColor="#fafaf9" />
              <stop offset="0.6" stopColor="#d6d3d1" />
              <stop offset="1" stopColor="#78716c" />
            </radialGradient>
          </defs>
        </svg>
      </div>
      <div className="ko-knob-label">{label}</div>
      <div className="ko-knob-value">{format(value)}</div>
    </div>
  )
}
