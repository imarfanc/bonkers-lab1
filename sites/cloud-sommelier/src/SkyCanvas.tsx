import { useEffect, useRef, type RefObject } from 'react'
import { buildShape, clamp, hitShape, makeGenes, type Genes, type Shape, type Weather } from './clouds'
import { drawSky, lightingAt, makeStars, renderSprite, type Sprite } from './sky'

export interface TastedCloud {
  id: number
  genes: Genes
}

export interface SkyControls {
  tasteRandom: () => void
}

interface LiveCloud {
  id: number
  genes: Genes
  shape: Shape
  x: number
  y: number
  homeY: number
  vx: number
  vy: number
  scale: number
  sprite: Sprite | null
  spriteKey: string
  fade: number
  phase: number
}

interface Drop {
  x: number
  y: number
  len: number
  speed: number
}

interface Breath {
  x: number
  y: number
  life: number
}

interface Props {
  hour: number
  weather: Weather
  selectedId: number | null
  onTaste: (c: TastedCloud) => void
  onMiss?: () => void
  controls?: RefObject<SkyControls | null>
}

const COUNTS: Record<Weather, number> = { fair: 9, breezy: 11, overcast: 15, drizzle: 15 }
const WIND: Record<Weather, number> = { fair: 1, breezy: 2.8, overcast: 0.7, drizzle: 1.25 }
const SPRITES_PER_FRAME = 3

export default function SkyCanvas({ hour, weather, selectedId, onTaste, onMiss, controls }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hourRef = useRef(hour)
  const weatherRef = useRef(weather)
  const selectedRef = useRef(selectedId)
  const tasteRef = useRef(onTaste)
  const missRef = useRef(onMiss)

  hourRef.current = hour
  weatherRef.current = weather
  selectedRef.current = selectedId
  tasteRef.current = onTaste
  missRef.current = onMiss

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!wrap || !canvas || !ctx) return

    let w = 1
    let h = 1
    let dpr = 1
    let nextId = 1
    let seed = (Math.random() * 1e9) >>> 0
    let clouds: LiveCloud[] = []
    let drops: Drop[] = []
    const breaths: Breath[] = []
    const stars = makeStars(140)
    let currentWeather: Weather | null = null
    let time = 0
    let last = performance.now()
    let raf = 0

    const widthFactor = () => clamp(w / 1100, 0.55, 1.25)
    const scaleFor = (g: Genes) => (0.42 + (1 - g.altitude) * 0.62) * widthFactor()
    const homeYFor = (g: Genes) => h * (0.16 + (1 - g.altitude) * 0.58)

    const spawn = (x: number): LiveCloud => {
      seed = (seed + 0x9e3779b1) >>> 0
      const genes = makeGenes(seed, weatherRef.current)
      const shape = buildShape(genes)
      const homeY = homeYFor(genes) + (Math.random() - 0.5) * h * 0.08
      return { id: nextId++, genes, shape, x, y: homeY, homeY, vx: 0, vy: 0, scale: scaleFor(genes), sprite: null, spriteKey: '', fade: 0, phase: Math.random() * Math.PI * 2 }
    }

    const halfWidth = (c: LiveCloud) => Math.max(-c.shape.minX, c.shape.maxX) * c.scale

    const populate = () => {
      const n = Math.round(COUNTS[weatherRef.current] * widthFactor())
      clouds = Array.from({ length: n }, (_, i) => spawn(((i + Math.random() * 0.8) / n) * (w * 1.2) - w * 0.1))
      clouds.sort((a, b) => b.genes.altitude - a.genes.altitude)
      drops = weatherRef.current === 'drizzle' ? Array.from({ length: Math.round(170 * widthFactor()) }, () => ({ x: Math.random() * w, y: Math.random() * h, len: 8 + Math.random() * 12, speed: 260 + Math.random() * 200 })) : []
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      for (const c of clouds) {
        c.scale = scaleFor(c.genes)
        c.homeY = homeYFor(c.genes)
        c.spriteKey = ''
      }
    }

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const hitTest = (x: number, y: number): LiveCloud | null => {
      for (let i = clouds.length - 1; i >= 0; i--) {
        const c = clouds[i]
        if (c.fade < 0.3) continue
        if (hitShape(c.shape, (x - c.x) / c.scale, (y - c.y) / c.scale)) return c
      }
      return null
    }

    let down: { x: number; y: number; t: number } | null = null
    let prev: { x: number; y: number } | null = null

    const onDown = (e: PointerEvent) => {
      const p = toLocal(e)
      down = { ...p, t: performance.now() }
      prev = p
    }
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e)
      const swirling = e.pointerType === 'mouse' || down !== null
      if (prev && swirling) {
        const dx = p.x - prev.x
        const dy = p.y - prev.y
        const dist = Math.hypot(dx, dy)
        if (dist > 0.5) {
          const R = 230 * widthFactor()
          for (const c of clouds) {
            const d = Math.hypot(c.x - p.x, c.y - (p.y + 20))
            if (d > R) continue
            const f = 1 - d / R
            c.vx = clamp(c.vx + dx * 3.2 * f, -320, 320)
            c.vy = clamp(c.vy + dy * 1.6 * f, -120, 120)
          }
          if (dist > 3 && breaths.length < 60) breaths.push({ x: p.x, y: p.y, life: 1 })
        }
      }
      prev = p
      if (e.pointerType === 'mouse') canvas.style.cursor = hitTest(p.x, p.y) ? 'pointer' : 'crosshair'
    }
    const onUp = (e: PointerEvent) => {
      const p = toLocal(e)
      if (down && Math.hypot(p.x - down.x, p.y - down.y) < 10 && performance.now() - down.t < 700) {
        const hit = hitTest(p.x, p.y)
        if (hit) tasteRef.current({ id: hit.id, genes: hit.genes })
        else missRef.current?.()
      }
      down = null
      if (e.pointerType !== 'mouse') prev = null
    }
    const onLeave = () => {
      down = null
      prev = null
    }

    if (controls) {
      controls.current = {
        tasteRandom: () => {
          const visible = clouds.filter((c) => c.fade > 0.5 && c.x > w * 0.05 && c.x < w * 0.95)
          const pool = visible.length ? visible : clouds
          const c = pool[Math.floor(Math.random() * pool.length)]
          if (c) tasteRef.current({ id: c.id, genes: c.genes })
        },
      }
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt
      const wx = weatherRef.current
      if (wx !== currentWeather) {
        currentWeather = wx
        populate()
      }
      const light = lightingAt(hourRef.current, wx)

      // Repaint a few stale sprites per frame so a slider drag never stalls.
      let budget = SPRITES_PER_FRAME
      const quality = Math.min(dpr, 1.5)
      for (const c of clouds) {
        if (c.spriteKey === light.key && c.sprite) continue
        if (budget-- <= 0) break
        c.sprite = renderSprite(c.shape, light, c.scale, quality, c.sprite?.canvas)
        c.spriteKey = light.key
      }

      const wind = WIND[wx]
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i]
        c.vx *= Math.exp(-dt * 0.9)
        c.vy *= Math.exp(-dt * 1.4)
        c.vy += (c.homeY - c.y) * dt * 0.6
        const drift = (7 + (1 - c.genes.altitude) * 16) * wind
        c.x += (drift + c.vx) * dt
        c.y += c.vy * dt + Math.sin(time * 0.35 + c.phase) * dt * 2
        if (c.sprite) c.fade = Math.min(1, c.fade + dt * 0.7)
        const hw = halfWidth(c)
        if (c.x - hw > w + 30 && c.id !== selectedRef.current) {
          const fresh = spawn(-hw - 30 - Math.random() * 160)
          fresh.x = -halfWidth(fresh) - 20 - Math.random() * 160
          clouds[i] = fresh
        } else if (c.x + hw < -260) {
          c.x = w + hw
        }
      }
      clouds.sort((a, b) => b.genes.altitude - a.genes.altitude)

      drawSky(ctx, w, h, light, stars, time)

      const sel = selectedRef.current
      for (const c of clouds) {
        if (!c.sprite || c.fade <= 0) continue
        ctx.globalAlpha = c.fade
        ctx.drawImage(c.sprite.canvas, c.x + c.sprite.ox, c.y + c.sprite.oy, c.sprite.w, c.sprite.h)
        ctx.globalAlpha = 1
        if (c.id === sel) {
          const hw = halfWidth(c) * 0.8
          ctx.save()
          ctx.strokeStyle = 'rgba(190,150,60,0.8)'
          ctx.lineWidth = 1.5
          ctx.setLineDash([3, 6])
          ctx.lineDashOffset = -time * 12
          ctx.beginPath()
          ctx.ellipse(c.x, c.y + 10, hw, 9, 0, 0, Math.PI * 2)
          ctx.stroke()
          ctx.setLineDash([])
          const topY = c.y + c.shape.minY * c.scale - 10
          ctx.font = '20px serif'
          ctx.textAlign = 'center'
          ctx.fillText('🍷', c.x, topY - 4 + Math.sin(time * 2) * 3)
          ctx.font = 'italic 13px "Iowan Old Style", Palatino, Georgia, serif'
          ctx.fillStyle = 'rgba(80,30,45,0.85)'
          ctx.fillText('en dégustation', c.x, c.y + 32)
          ctx.restore()
        }
      }

      if (drops.length) {
        ctx.strokeStyle = 'rgba(205,218,236,0.38)'
        ctx.lineWidth = 1
        ctx.beginPath()
        const slant = wind * 18
        for (const d of drops) {
          d.y += d.speed * dt
          d.x += slant * dt
          if (d.y > h) {
            d.y = h * 0.25 * Math.random()
            d.x = Math.random() * w
          }
          ctx.moveTo(d.x, d.y)
          ctx.lineTo(d.x + slant * 0.04, d.y + d.len)
        }
        ctx.stroke()
      }

      for (let i = breaths.length - 1; i >= 0; i--) {
        const b = breaths[i]
        b.life -= dt * 1.1
        if (b.life <= 0) {
          breaths.splice(i, 1)
          continue
        }
        const r = 10 + (1 - b.life) * 34
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r)
        g.addColorStop(0, `rgba(255,255,255,${(0.16 * b.life).toFixed(3)})`)
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onLeave)
    canvas.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onLeave)
      canvas.removeEventListener('pointerleave', onLeave)
      if (controls) controls.current = null
    }
  }, [controls])

  return (
    <div className="sky-wrap" ref={wrapRef}>
      <canvas ref={canvasRef} className="sky-canvas" aria-label="A sky full of drifting clouds. Click or tap a cloud to taste it." role="img" />
    </div>
  )
}
