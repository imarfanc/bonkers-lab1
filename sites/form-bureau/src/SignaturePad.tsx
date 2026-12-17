import { useEffect, useRef, type PointerEvent } from 'react'
import { Button } from 'antd'

interface Props {
  value?: string
  onChange?: (v: string) => void
  ink?: string
}

/** A box to sign in. Its value is "<point count>|<png data url>", or '' when empty. */
export default function SignaturePad({ value, onChange, ink = '#1f2937' }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const points = useRef(0)

  // Size the canvas for the screen, and redraw a saved signature (for example after going back a page).
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    const rect = c.getBoundingClientRect()
    c.width = Math.round(rect.width * dpr)
    c.height = Math.round(rect.height * dpr)
    const g = c.getContext('2d')
    if (!g) return
    g.scale(dpr, dpr)
    if (value) {
      const [count, url] = [Number(value.split('|')[0]), value.slice(value.indexOf('|') + 1)]
      points.current = count
      const img = new Image()
      img.onload = () => g.drawImage(img, 0, 0, rect.width, rect.height)
      img.src = url
    }
    // Only on mount: later changes come from drawing on this canvas.
  }, [])

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = true
    last.current = pos(e)
  }

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return
    const g = e.currentTarget.getContext('2d')
    if (!g) return
    const p = pos(e)
    const speed = Math.hypot(p.x - last.current.x, p.y - last.current.y)
    g.strokeStyle = ink
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.lineWidth = Math.max(1.2, 3.2 - speed * 0.08)
    g.beginPath()
    g.moveTo(last.current.x, last.current.y)
    g.lineTo(p.x, p.y)
    g.stroke()
    last.current = p
    points.current += 1
  }

  const up = () => {
    if (!drawing.current) return
    drawing.current = false
    last.current = null
    const c = canvas.current
    if (c) onChange?.(`${points.current}|${c.toDataURL('image/png')}`)
  }

  const clear = () => {
    const c = canvas.current
    const g = c?.getContext('2d')
    if (c && g) {
      g.save()
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, c.width, c.height)
      g.restore()
    }
    points.current = 0
    onChange?.('')
  }

  return (
    <div className="fb-sigpad">
      <canvas ref={canvas} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Signature box. Draw your signature here." />
      <span className="fb-sigpad-x">✕</span>
      <span className="fb-sigpad-line">SIGN ABOVE THE LINE. NOT ON IT. NOT BELOW IT.</span>
      <Button size="small" className="fb-sigpad-clear" onClick={clear}>
        Start again (Form 27-B/S)
      </Button>
    </div>
  )
}
