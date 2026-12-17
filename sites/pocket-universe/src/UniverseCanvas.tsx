import { useEffect, useRef, type MouseEvent } from 'react'
import { W, H, radiusOf, step, seedNebula, dropBlackHole, smite, type Universe } from './sim'

export type Tool = 'nebula' | 'hole' | 'smite'

interface Props {
  universe: Universe
  tool: Tool
  onAction?: (tool: Tool) => void
}

// Draws the universe and runs the clock. Clicks use the current tool.
export default function UniverseCanvas({ universe, tool, onAction }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const toolRef = useRef(tool)
  toolRef.current = tool

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)

    const bg: [number, number, number, number][] = []
    for (let i = 0; i < 220; i++) bg.push([Math.random() * W, Math.random() * H, Math.random() * 1.2, Math.random()])

    let raf = 0
    let spin = 0
    const frame = () => {
      step(universe)
      spin += 0.03
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(4,5,14,0.32)'
      ctx.fillRect(0, 0, W, H)

      // far background stars, twinkling politely
      for (const s of bg) {
        const tw = 0.35 + 0.35 * Math.sin(spin * 0.7 + s[3] * 20)
        ctx.fillStyle = `rgba(200,210,255,${tw * 0.5})`
        ctx.fillRect(s[0], s[1], s[2], s[2])
      }

      ctx.globalCompositeOperation = 'lighter'
      for (const b of universe.bodies) {
        const r = radiusOf(b)
        if (b.kind === 'dust') {
          ctx.fillStyle = `hsla(${b.hue},70%,75%,0.55)`
          ctx.fillRect(b.x - 0.8, b.y - 0.8, 1.6, 1.6)
        } else if (b.kind === 'star') {
          const heat = Math.min(1, b.m / 70)
          const hue = 30 + heat * 190
          const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * 4)
          g.addColorStop(0, `hsla(${hue},100%,92%,1)`)
          g.addColorStop(0.25, `hsla(${hue},95%,65%,0.75)`)
          g.addColorStop(1, `hsla(${hue},90%,50%,0)`)
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(b.x, b.y, r * 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.globalCompositeOperation = 'source-over'
      for (const b of universe.bodies) {
        if (b.kind !== 'hole') continue
        const r = radiusOf(b)
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(spin * (1 + 30 / r))
        const ring = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 2.6)
        ring.addColorStop(0, 'rgba(255,170,60,0.95)')
        ring.addColorStop(0.4, 'rgba(255,80,40,0.45)')
        ring.addColorStop(1, 'rgba(120,20,80,0)')
        ctx.fillStyle = ring
        ctx.scale(1, 0.45)
        ctx.beginPath()
        ctx.arc(0, 0, r * 2.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        ctx.fillStyle = '#000'
        ctx.beginPath()
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(255,200,120,0.6)'
        ctx.lineWidth = 1
        ctx.stroke()
      }

      for (const e of universe.effects) {
        if (e.type === 'ring') {
          ctx.strokeStyle = `rgba(${e.color},${e.life * 0.8})`
          ctx.lineWidth = 2 * e.life + 0.5
          ctx.beginPath()
          ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2)
          ctx.stroke()
        } else if (e.type === 'flash') {
          const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, Math.max(1, e.r))
          g.addColorStop(0, `rgba(255,255,255,${e.life * 0.9})`)
          g.addColorStop(1, 'rgba(160,180,255,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(e.x, e.y, Math.max(1, e.r), 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (universe.entropy >= 100) {
        ctx.fillStyle = 'rgba(4,5,14,0.5)'
        ctx.fillRect(0, 0, W, H)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [universe])

  const click = (ev: MouseEvent<HTMLCanvasElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = ((ev.clientX - rect.left) / rect.width) * W
    const y = ((ev.clientY - rect.top) / rect.height) * H
    const t = toolRef.current
    if (t === 'nebula') seedNebula(universe, x, y)
    else if (t === 'hole') dropBlackHole(universe, x, y)
    else if (t === 'smite') smite(universe, x, y)
    onAction?.(t)
  }

  return (
    <canvas
      ref={ref}
      onClick={click}
      style={{ width: '100%', aspectRatio: `${W} / ${H}`, display: 'block', borderRadius: 10, cursor: 'crosshair', background: '#04050e' }}
    />
  )
}
