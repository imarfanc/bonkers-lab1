import type { CSSProperties, PointerEvent } from 'react'
import { STAMPED, STAMPS, type PlacedStamp, type StampKind } from './bureau'

export const stampColor = (kind: StampKind) => (kind === 'STAMPED' ? STAMPED.color : STAMPS.find((s) => s.kind === kind)?.color ?? '#b91c1c')

/** An inked impression on paper. */
export function StampMark({ s }: { s: PlacedStamp }) {
  const ink = s.ink ?? 1
  const style = {
    left: `${s.x}%`,
    top: `${s.y}%`,
    color: stampColor(s.kind),
    opacity: 0.45 + ink * 0.5,
    ['--rot' as string]: `${s.rot}deg`,
  } as CSSProperties
  return (
    <span className="fb-mark" style={style} aria-label={`${s.kind} stamp`}>
      <span className="fb-mark-inner">{s.kind}</span>
      <span className="fb-mark-date">MINISTRY · {new Date().getFullYear()}</span>
    </span>
  )
}

/** A wooden rubber stamp you can pick up. */
export function StampTool({
  kind,
  armed,
  ink,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onActivate,
  ghost,
}: {
  kind: StampKind
  armed?: boolean
  ink?: number
  onPointerDown?: (e: PointerEvent<HTMLButtonElement>) => void
  onPointerMove?: (e: PointerEvent<HTMLButtonElement>) => void
  onPointerUp?: (e: PointerEvent<HTMLButtonElement>) => void
  onActivate?: () => void
  ghost?: boolean
}) {
  const color = stampColor(kind)
  return (
    <button
      type="button"
      className={`fb-tool${armed ? ' is-armed' : ''}${ghost ? ' is-ghost' : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onActivate?.()
        }
      }}
      aria-pressed={armed}
      aria-label={`${kind} stamp${armed ? ', picked up' : ''}`}
      tabIndex={ghost ? -1 : 0}
    >
      <span className="fb-tool-knob" />
      <span className="fb-tool-neck" />
      <span className="fb-tool-base" />
      <span className="fb-tool-rubber" style={{ color, borderColor: color, opacity: ink === undefined ? 1 : 0.5 + ink * 0.5 }}>
        {kind}
      </span>
    </button>
  )
}
