// Painting the sky and its clouds on canvas.
import { buildShape, clamp, rng, type Genes, type Puff, type Shape, type Weather } from './clouds'

export type RGB = [number, number, number]

export interface Light {
  top: RGB
  bottom: RGB
  lit: RGB
  shadow: RGB
  /** 0..1 how strongly the sun shows. */
  sun: number
  sunX: number
  sunY: number
  moon: number
  moonX: number
  moonY: number
  stars: number
  /** Changes when cloud sprites should be repainted. */
  key: string
}

interface Key {
  h: number
  top: RGB
  bottom: RGB
  lit: RGB
  shadow: RGB
  stars: number
}

const KEYS: Key[] = [
  { h: 0, top: [10, 18, 46], bottom: [34, 48, 92], lit: [118, 132, 176], shadow: [38, 46, 80], stars: 1 },
  { h: 4.5, top: [16, 24, 60], bottom: [52, 60, 110], lit: [128, 136, 180], shadow: [44, 50, 88], stars: 0.9 },
  { h: 5.8, top: [52, 66, 120], bottom: [244, 170, 140], lit: [255, 210, 196], shadow: [112, 92, 132], stars: 0.25 },
  { h: 7.2, top: [124, 180, 232], bottom: [255, 226, 200], lit: [255, 246, 236], shadow: [168, 170, 198], stars: 0 },
  { h: 12, top: [70, 158, 232], bottom: [206, 233, 251], lit: [255, 255, 255], shadow: [176, 196, 218], stars: 0 },
  { h: 16.5, top: [92, 156, 216], bottom: [255, 228, 186], lit: [255, 244, 222], shadow: [174, 160, 178], stars: 0 },
  { h: 18.6, top: [66, 86, 150], bottom: [255, 150, 104], lit: [255, 196, 150], shadow: [124, 90, 124], stars: 0 },
  { h: 20, top: [30, 36, 84], bottom: [128, 88, 140], lit: [206, 168, 200], shadow: [72, 58, 98], stars: 0.35 },
  { h: 21.5, top: [12, 20, 50], bottom: [40, 50, 96], lit: [124, 134, 178], shadow: [40, 46, 82], stars: 0.9 },
  { h: 24, top: [10, 18, 46], bottom: [34, 48, 92], lit: [118, 132, 176], shadow: [38, 46, 80], stars: 1 },
]

export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`
const lighten = (c: RGB, t: number): RGB => mix(c, [255, 255, 255], t)

const GREY_SKY: RGB = [150, 160, 174]
const GREY_LIT: RGB = [214, 220, 228]
const GREY_SHADOW: RGB = [120, 128, 142]

export function lightingAt(hourIn: number, weather: Weather): Light {
  const hour = ((hourIn % 24) + 24) % 24
  let i = 0
  while (i < KEYS.length - 2 && KEYS[i + 1].h <= hour) i++
  const a = KEYS[i]
  const b = KEYS[i + 1]
  const t = clamp((hour - a.h) / (b.h - a.h))
  let top = mix(a.top, b.top, t)
  let bottom = mix(a.bottom, b.bottom, t)
  let lit = mix(a.lit, b.lit, t)
  let shadow = mix(a.shadow, b.shadow, t)
  let stars = a.stars + (b.stars - a.stars) * t

  const day = hour > 5.6 && hour < 19.4 ? Math.sin((Math.PI * (hour - 5.6)) / 13.8) : 0
  let sun = clamp(day * 1.6)
  const sunX = (hour - 5.6) / 13.8
  const sunY = 0.92 - day * 0.78
  const nightHour = (hour + 12) % 24
  const night = nightHour > 7 && nightHour < 17 ? Math.sin((Math.PI * (nightHour - 7)) / 10) : 0
  let moon = clamp(night * 1.5)

  if (weather === 'overcast' || weather === 'drizzle') {
    const k = weather === 'drizzle' ? 0.72 : 0.58
    const dark = Math.max(0.25, Math.max(lit[0], lit[1], lit[2]) / 255)
    top = mix(top, mix(GREY_SKY, top, 0.2).map((v) => v * dark) as RGB, k)
    bottom = mix(bottom, GREY_SKY.map((v) => v * Math.min(1, dark * 1.08)) as RGB, k)
    lit = mix(lit, GREY_LIT.map((v) => v * dark) as RGB, k * 0.8)
    shadow = mix(shadow, GREY_SHADOW.map((v) => v * dark) as RGB, k)
    sun *= 0.25
    moon *= 0.3
    stars *= 0.15
  }
  const key = `${Math.round(hour * 4)}|${weather}`
  return { top, bottom, lit, shadow, sun, sunX, sunY, moon, moonX: (nightHour - 7) / 10, moonY: 0.9 - night * 0.7, stars, key }
}

export interface Star {
  x: number
  y: number
  s: number
  p: number
}

export function makeStars(n: number): Star[] {
  const r = rng(1234)
  return Array.from({ length: n }, () => ({ x: r(), y: r() * 0.75, s: 0.6 + r() * 1.4, p: r() * Math.PI * 2 }))
}

export function drawSky(ctx: CanvasRenderingContext2D, w: number, h: number, light: Light, stars: Star[], time: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, rgba(light.top, 1))
  g.addColorStop(0.7, rgba(mix(light.top, light.bottom, 0.75), 1))
  g.addColorStop(1, rgba(light.bottom, 1))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  if (light.stars > 0.02) {
    ctx.fillStyle = '#fffbea'
    for (const s of stars) {
      ctx.globalAlpha = light.stars * (0.55 + 0.45 * Math.sin(time * 1.3 + s.p))
      ctx.fillRect(s.x * w, s.y * h, s.s, s.s)
    }
    ctx.globalAlpha = 1
  }

  if (light.sun > 0.01) {
    const x = light.sunX * w
    const y = light.sunY * h
    const warm: RGB = mix([255, 170, 90], [255, 250, 225], clamp((1 - light.sunY) * 1.4))
    const glow = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * 0.45)
    glow.addColorStop(0, rgba(warm, 0.55 * light.sun))
    glow.addColorStop(0.25, rgba(warm, 0.18 * light.sun))
    glow.addColorStop(1, rgba(warm, 0))
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = rgba(lighten(warm, 0.5), Math.min(1, light.sun * 1.2))
    ctx.beginPath()
    ctx.arc(x, y, 26, 0, Math.PI * 2)
    ctx.fill()
  }

  if (light.moon > 0.01) {
    const x = light.moonX * w
    const y = light.moonY * h
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 120)
    glow.addColorStop(0, `rgba(230,236,255,${(0.35 * light.moon).toFixed(3)})`)
    glow.addColorStop(1, 'rgba(230,236,255,0)')
    ctx.fillStyle = glow
    ctx.fillRect(x - 120, y - 120, 240, 240)
    ctx.fillStyle = `rgba(250,248,232,${light.moon.toFixed(3)})`
    ctx.beginPath()
    ctx.arc(x, y, 18, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = rgba(mix(light.top, light.bottom, light.moonY), light.moon)
    ctx.beginPath()
    ctx.arc(x + 8, y - 5, 16, 0, Math.PI * 2)
    ctx.fill()
  }

  // Horizon haze
  const haze = ctx.createLinearGradient(0, h * 0.6, 0, h)
  haze.addColorStop(0, rgba(lighten(light.bottom, 0.3), 0))
  haze.addColorStop(1, rgba(lighten(light.bottom, 0.3), 0.45))
  ctx.fillStyle = haze
  ctx.fillRect(0, h * 0.6, w, h * 0.4)
}

function puff(ctx: CanvasRenderingContext2D, p: Puff, c: RGB, alpha: number, dy = 0, rScale = 1) {
  const r = p.r * rScale
  ctx.save()
  ctx.translate(p.x, p.y + dy)
  if (p.rot) ctx.rotate(p.rot)
  if (p.sx !== 1) ctx.scale(p.sx, 1)
  const g = ctx.createRadialGradient(-r * 0.22, -r * 0.3, r * 0.05, 0, 0, r)
  g.addColorStop(0, rgba(lighten(c, 0.25), alpha))
  g.addColorStop(0.45, rgba(c, alpha * 0.82))
  g.addColorStop(0.8, rgba(c, alpha * 0.3))
  g.addColorStop(1, rgba(c, 0))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Paint a cloud in its own local units. */
export function paintCloud(ctx: CanvasRenderingContext2D, shape: Shape, light: Light) {
  const wisps = shape.puffs.filter((p) => p.kind === 'wisp')
  const solid = shape.puffs.filter((p) => p.kind === 'base' || p.kind === 'core').sort((a, b) => a.tone - b.tone)
  const caps = shape.puffs.filter((p) => p.kind === 'cap')
  const deep = mix(light.shadow, [40, 40, 70], 0.18)
  for (const p of wisps) puff(ctx, p, mix(light.shadow, light.lit, p.tone), p.a)
  // A darker underside, painted first and a little lower
  for (const p of solid) puff(ctx, p, deep, p.a * 0.42, p.r * 0.28, 1.02)
  for (const p of solid) puff(ctx, p, mix(light.shadow, light.lit, p.tone), p.a)
  for (const p of caps) puff(ctx, p, mix(light.shadow, light.lit, p.tone), p.a)
}

export interface Sprite {
  canvas: HTMLCanvasElement
  /** Where the sprite's top-left sits relative to the cloud's origin, in CSS pixels. */
  ox: number
  oy: number
  w: number
  h: number
}

export function renderSprite(shape: Shape, light: Light, scale: number, quality: number, reuse?: HTMLCanvasElement): Sprite {
  const pad = 6
  const w = Math.ceil((shape.maxX - shape.minX) * scale + pad * 2)
  const h = Math.ceil((shape.maxY - shape.minY) * scale + pad * 2)
  const canvas = reuse ?? document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(w * quality))
  canvas.height = Math.max(1, Math.ceil(h * quality))
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.scale(quality, quality)
    ctx.translate(pad - shape.minX * scale, pad - shape.minY * scale)
    ctx.scale(scale, scale)
    paintCloud(ctx, shape, light)
  }
  return { canvas, ox: shape.minX * scale - pad, oy: shape.minY * scale - pad, w, h }
}

/** A small framed picture of a cloud for the cellar. */
export function renderThumbnail(genes: Genes, hour: number, weather: Weather): string {
  const W = 240
  const H = 150
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const light = lightingAt(hour, weather)
  drawSky(ctx, W, H, { ...light, sunX: 0.8, sunY: 0.3 }, makeStars(30), 0)
  const shape = buildShape(genes)
  const s = Math.min((W * 0.78) / (shape.maxX - shape.minX), (H * 0.66) / (shape.maxY - shape.minY))
  ctx.save()
  ctx.translate(W / 2 - ((shape.minX + shape.maxX) / 2) * s, H / 2 - ((shape.minY + shape.maxY) / 2) * s)
  ctx.scale(s, s)
  paintCloud(ctx, shape, light)
  ctx.restore()
  return canvas.toDataURL('image/jpeg', 0.82)
}
