import { useRef, type PointerEvent, type ReactNode } from 'react'

export interface WinState {
  id: number
  app: string
  title: string
  icon: string
  x: number
  y: number
  w: number
  z: number
  min: boolean
  max: boolean
  fileId?: string
  dialog?: boolean
}

interface Props {
  win: WinState
  active: boolean
  mobile: boolean
  shake?: boolean
  onFocus: () => void
  onMove: (x: number, y: number) => void
  onClose: () => void
  onMin: () => void
  onMax: () => void
  children: ReactNode
  status?: ReactNode
}

export default function Window({ win, active, mobile, shake, onFocus, onMove, onClose, onMin, onMax, children, status }: Props) {
  const drag = useRef<{ dx: number; dy: number } | null>(null)

  const down = (e: PointerEvent<HTMLDivElement>) => {
    onFocus()
    if (mobile || win.max || (e.target as HTMLElement).closest('button')) return
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const maxX = window.innerWidth - 80
    const maxY = window.innerHeight - 80
    onMove(Math.min(maxX, Math.max(-win.w + 80, e.clientX - drag.current.dx)), Math.min(maxY, Math.max(0, e.clientY - drag.current.dy)))
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = null
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const style = win.max
    ? { zIndex: win.z }
    : mobile
      ? { zIndex: win.z, top: 6 + (win.id % 4) * 10 }
      : { zIndex: win.z, left: win.x, top: win.y, width: win.w }

  return (
    <section
      className={`win ${active ? 'active' : ''} ${win.max ? 'max' : ''} ${mobile ? 'mobile' : ''} ${win.dialog ? 'dialog' : ''} ${shake ? 'shake' : ''}`}
      style={style}
      onPointerDown={onFocus}
      aria-label={win.title}
      role="dialog"
      hidden={win.min}
    >
      <div className="titlebar" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={() => !win.dialog && onMax()}>
        <span className="t-icon" aria-hidden>{win.icon}</span>
        <span className="t-text">{win.title}</span>
        {!win.dialog && <button className="t-btn" aria-label="Minimise" onClick={onMin}>_</button>}
        {!win.dialog && !mobile && <button className="t-btn" aria-label={win.max ? 'Restore' : 'Maximise'} onClick={onMax}>{win.max ? '❐' : '□'}</button>}
        <button className="t-btn close" aria-label="Close" onClick={onClose}>×</button>
      </div>
      <div className="win-body">{children}</div>
      {status && <div className="statusbar">{status}</div>}
    </section>
  )
}
