// A tiny, slightly irresponsible universe.
// Plain JS so the React side only reads summaries a few times a second.

export type Kind = 'dust' | 'star' | 'hole'
export type CivStatus = 'Thriving' | 'Ascended' | 'Extinct'
export type EventType =
  | 'bigbang' | 'supernova' | 'hole' | 'merge' | 'civ' | 'extinct' | 'ascend'
  | 'nebula' | 'smite' | 'sign' | 'star' | 'law' | 'heat'

export interface Body { id: number; x: number; y: number; vx: number; vy: number; m: number; kind: Kind; age: number; hue: number; spinAngle?: number; lastQuasar?: number }
export interface Civ { key: number; name: string; starId: number; tech: number; mood: string; moodColor: string; status: CivStatus; bornAt: number; pop: number; endedAt?: number }
export interface CosmicEvent { id: string; type: EventType; text: string; at: number }
export interface Complaint { key: number; from: string; starId: number; text: string; at: number; fresh: boolean }
export interface Effect { type: 'ring' | 'flash'; x: number; y: number; r: number; life: number; max: number; color?: string }
export interface Laws { G: number; darkEnergy: number; timeScale: number; drag: number }
export interface Counters { supernovae: number; holes: number; extinct: number; ascended: number }
export interface Universe {
  bodies: Body[]; civs: Civ[]; events: CosmicEvent[]; complaints: Complaint[]; effects: Effect[]
  tick: number; nextId: number; nextCiv: number; nextComplaint: number; entropy: number
  paused: boolean; laws: Laws; counters: Counters; heatDeathLogged?: boolean
}
export type Summary = ReturnType<typeof summary>

export const W = 1200
export const H = 760

const STAR_MASS = 4
const SUPERNOVA_MASS = 70
const HOLE_MASS = 110

const SYL_A = ['zor', 'vel', 'qua', 'mi', 'ther', 'ob', 'lun', 'kra', 'esh', 'pli', 'yu', 'dra', 'nim', 'sa', 'gor', 'fen']
const SYL_B = ['va', 'ni', 'lo', 'tek', 'ri', 'xa', 'mu', 'do', 'el', 'zz', 'ar', 'ix', 'on', 'ee']
const MOODS: [string, string][] = [
  ['Optimistic', 'green'],
  ['Existential', 'purple'],
  ['Arguing about tabs vs spaces', 'orange'],
  ['Building a pyramid', 'gold'],
  ['Discovered fire (again)', 'volcano'],
  ['Worshipping you', 'magenta'],
  ['Writing complaints', 'red'],
  ['Inventing jazz', 'cyan'],
  ['Mildly concerned', 'blue'],
  ['Unionizing', 'geekblue'],
]
const COMPLAINTS = [
  'report that gravity has been "a bit much lately".',
  'would like to know who approved the last supernova.',
  'ask whether the speed of light could be "just slightly faster, for commuting".',
  'have noticed the universe is expanding and want to know if this is about them.',
  'request a refund for the dinosaurs.',
  'say a nearby black hole keeps eating their mail.',
  'filed a formal objection to entropy.',
  'want weekends added to the laws of physics.',
  'claim their sun is flickering and suspect a loose wire.',
  'are asking, politely, what the point of all this is.',
]
const REPLIES_TO_SIGN = [
  'They built a temple shaped like your cursor.',
  'They interpreted it as a tax increase.',
  'They started a podcast about it.',
  'Their philosophers are now unbearable.',
  'They replied with a sign of their own. It is rude.',
  'They invented telescopes to look for you.',
  'Nobody noticed. They were watching sports.',
  'Tech level up. They now have spreadsheets.',
]

const rand = (a: number, b: number): number => a + Math.random() * (b - a)
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]
const cap = (s: string): string => s[0].toUpperCase() + s.slice(1)

function civName() {
  const n = pick(SYL_A) + pick(SYL_B) + (Math.random() < 0.5 ? pick(SYL_B) : '')
  return 'The ' + cap(n) + (Math.random() < 0.5 ? 'i' : 'ans')
}

export function radiusOf(b: Body): number {
  if (b.kind === 'hole') return 4 + Math.sqrt(b.m) * 0.55
  if (b.kind === 'dust') return 1.2
  return 1.5 + Math.sqrt(b.m) * 0.62
}

export function createUniverse(): Universe {
  const u: Universe = {
    bodies: [],
    civs: [],
    events: [],
    complaints: [],
    effects: [],
    tick: 0,
    nextId: 1,
    nextCiv: 1,
    nextComplaint: 1,
    entropy: 0,
    paused: false,
    laws: { G: 1, darkEnergy: 1, timeScale: 1, drag: 1 },
    counters: { supernovae: 0, holes: 0, extinct: 0, ascended: 0 },
  }
  bigBang(u)
  return u
}

export function bigBang(u: Universe): void {
  u.bodies = []
  u.civs = []
  u.effects = []
  u.tick = 0
  u.entropy = 0
  u.counters = { supernovae: 0, holes: 0, extinct: 0, ascended: 0 }
  for (let i = 0; i < 4; i++) {
    seedNebula(u, rand(W * 0.2, W * 0.8), rand(H * 0.2, H * 0.8), 70, true)
  }
  for (let i = 0; i < 60; i++) addBody(u, rand(0, W), rand(0, H), rand(-0.3, 0.3), rand(-0.3, 0.3), rand(0.4, 1.4))
  u.effects.push({ type: 'flash', x: W / 2, y: H / 2, r: 0, life: 1, max: 900 })
  log(u, 'bigbang', 'Big Bang executed. Universe #0042 is live.')
}

function addBody(u: Universe, x: number, y: number, vx: number, vy: number, m: number, kind?: Kind): Body {
  const b: Body = { id: u.nextId++, x, y, vx, vy, m, kind: kind || (m >= STAR_MASS ? 'star' : 'dust'), age: 0, hue: rand(0, 360) }
  u.bodies.push(b)
  return b
}

export function seedNebula(u: Universe, x: number, y: number, count = 45, quiet = false): void {
  const spin = Math.random() < 0.5 ? 1 : -1
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2)
    const d = Math.sqrt(Math.random()) * 70
    const px = x + Math.cos(a) * d
    const py = y + Math.sin(a) * d
    const sp = 0.6 * (d / 70)
    addBody(u, px, py, -Math.sin(a) * sp * spin + rand(-0.1, 0.1), Math.cos(a) * sp * spin + rand(-0.1, 0.1), rand(0.4, 1.6))
  }
  if (!quiet) log(u, 'nebula', `A nebula was seeded at (${Math.round(x)}, ${Math.round(y)}). Paperwork pending.`)
}

export function dropBlackHole(u: Universe, x: number, y: number): void {
  addBody(u, x, y, 0, 0, HOLE_MASS, 'hole')
  u.counters.holes++
  u.effects.push({ type: 'ring', x, y, r: 0, life: 1, max: 160, color: '255,140,40' })
  log(u, 'hole', 'An unscheduled black hole was deployed by an administrator.')
}

export function smite(u: Universe, x: number, y: number, radius = 60): void {
  const before = u.bodies.length
  const doomed = new Set<number>()
  u.bodies = u.bodies.filter((b) => {
    const hit = Math.hypot(b.x - x, b.y - y) < radius
    if (hit) doomed.add(b.id)
    return !hit
  })
  const n = before - u.bodies.length
  for (const c of u.civs) {
    if (c.status === 'Thriving' && doomed.has(c.starId)) endCiv(u, c, 'Extinct', 'was smitten. Literally.')
  }
  u.effects.push({ type: 'ring', x, y, r: 0, life: 1, max: radius * 1.6, color: '255,80,80' })
  if (n) log(u, 'smite', `${n} objects removed by divine intervention. HR has been notified.`)
}

function log(u: Universe, type: EventType, text: string): void {
  u.events.unshift({ id: u.tick + ':' + Math.random().toString(36).slice(2, 7), type, text, at: u.tick })
  if (u.events.length > 60) u.events.length = 60
}

function endCiv(u: Universe, c: Civ, status: CivStatus, why: string): void {
  c.status = status
  c.endedAt = u.tick
  if (status === 'Extinct') u.counters.extinct++
  if (status === 'Ascended') u.counters.ascended++
  log(u, status === 'Ascended' ? 'ascend' : 'extinct', `${c.name} ${why}`)
}

function quasar(u: Universe, b: Body): void {
  const jets = 48
  const out = b.m * 0.85
  for (let i = 0; i < jets; i++) {
    const side = i % 2 ? 1 : -1
    const a = b.spinAngle ?? (b.spinAngle = rand(0, Math.PI))
    const ang = a + (side < 0 ? Math.PI : 0) + rand(-0.35, 0.35)
    const sp = rand(5, 8)
    const r = radiusOf(b) + 24
    addBody(u, b.x + Math.cos(ang) * r, b.y + Math.sin(ang) * r, Math.cos(ang) * sp, Math.sin(ang) * sp, out / jets)
  }
  b.m -= out
  b.lastQuasar = u.tick
  u.effects.push({ type: 'ring', x: b.x, y: b.y, r: 0, life: 1, max: 260, color: '120,255,230' })
  log(u, 'hole', `Black hole #${b.id} ate too much and fired a quasar jet across the universe.`)
}

function supernova(u: Universe, b: Body): void {
  u.counters.supernovae++
  // most of the star goes back into the cosmos as dust, so new stars can form
  const shards = 40
  const shardMass = Math.min(STAR_MASS * 0.5, (b.m * 0.6) / shards)
  for (let i = 0; i < shards; i++) {
    const a = (i / shards) * Math.PI * 2 + rand(-0.1, 0.1)
    const sp = rand(2.2, 4.5)
    const r = radiusOf(b) + 8
    addBody(u, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, b.vx + Math.cos(a) * sp, b.vy + Math.sin(a) * sp, shardMass * rand(0.7, 1.3))
  }
  u.effects.push({ type: 'ring', x: b.x, y: b.y, r: 0, life: 1, max: 220, color: '180,200,255' })
  u.effects.push({ type: 'flash', x: b.x, y: b.y, r: 0, life: 1, max: 140 })
  const remnant = b.m * 0.4
  if (b.m > HOLE_MASS * 0.8 && Math.random() < 0.6) {
    b.kind = 'hole'
    b.m = Math.max(remnant, 40)
    u.counters.holes++
    log(u, 'hole', `Star #${b.id} collapsed into a black hole. It seems fine about it.`)
  } else {
    b.m = Math.max(remnant * 0.5, STAR_MASS)
    b.age = 0
    log(u, 'supernova', `Star #${b.id} went supernova. Nearby residents describe it as "loud".`)
  }
  for (const c of u.civs) {
    if (c.status === 'Thriving' && c.starId === b.id) {
      if (c.tech >= 85) endCiv(u, c, 'Ascended', 'saw the supernova coming and ascended to a higher plane.')
      else endCiv(u, c, 'Extinct', 'did not see the supernova coming.')
    }
  }
}

export function step(u: Universe): void {
  if (u.paused) return
  const { G, darkEnergy, timeScale, drag } = u.laws
  const dt = 0.6 * timeScale
  const bodies = u.bodies
  const n = bodies.length
  const cx = W / 2
  const cy = H / 2

  // gravity (softened), O(n^2) but n stays small
  for (let i = 0; i < n; i++) {
    const a = bodies[i]
    let ax = 0
    let ay = 0
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      const b = bodies[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d2 = dx * dx + dy * dy + 90
      const f = (0.35 * G * b.m) / (d2 * Math.sqrt(d2))
      ax += dx * f
      ay += dy * f
    }
    // dark energy pushes outward, a soft wall pulls back in
    const ex = a.x - cx
    const ey = a.y - cy
    // dark energy pushes outward; a gentle pull and a soft wall keep things on screen
    ax += ex * 0.0000022 * (darkEnergy - 1)
    ay += ey * 0.0000022 * (darkEnergy - 1)
    const M = 90
    if (a.x < M) ax += 0.0006 * (M - a.x)
    if (a.x > W - M) ax -= 0.0006 * (a.x - (W - M))
    if (a.y < M) ay += 0.0006 * (M - a.y)
    if (a.y > H - M) ay -= 0.0006 * (a.y - (H - M))
    a.vx = (a.vx + ax * dt * 10) * (1 - 0.0015 * drag)
    a.vy = (a.vy + ay * dt * 10) * (1 - 0.0015 * drag)
  }
  for (const b of bodies) {
    const sp = Math.hypot(b.vx, b.vy)
    if (sp > 6) {
      b.vx *= 6 / sp
      b.vy *= 6 / sp
    }
    b.x += b.vx * dt
    b.y += b.vy * dt
    if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * 0.5 }
    if (b.x > W) { b.x = W; b.vx = -Math.abs(b.vx) * 0.5 }
    if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy) * 0.5 }
    if (b.y > H) { b.y = H; b.vy = -Math.abs(b.vy) * 0.5 }
    b.age += timeScale
  }

  // mergers
  const dead = new Set<number>()
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i]
    if (dead.has(a.id)) continue
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j]
      if (dead.has(b.id)) continue
      const rr = radiusOf(a) + radiusOf(b)
      const dx = b.x - a.x
      const dy = b.y - a.y
      if (dx * dx + dy * dy < rr * rr) {
        const [big, small] = a.m >= b.m || a.kind === 'hole' ? [a, b] : [b, a]
        if (small.kind === 'hole' && big.kind !== 'hole') continue
        const m = big.m + small.m
        big.vx = (big.vx * big.m + small.vx * small.m) / m
        big.vy = (big.vy * big.m + small.vy * small.m) / m
        const wasDust = big.kind === 'dust'
        big.m = m
        dead.add(small.id)
        for (const c of u.civs) {
          if (c.status === 'Thriving' && c.starId === small.id) {
            if (big.kind === 'hole') endCiv(u, c, 'Extinct', 'fell into a black hole. Their last message was "huh".')
            else c.starId = big.id
          }
        }
        if (big.kind === 'dust' && big.m >= STAR_MASS) big.kind = 'star'
        if (wasDust && big.kind === 'star' && Math.random() < 0.06) {
          log(u, 'star', `Star #${big.id} ignited. It has been assigned a manager.`)
        }
        if (small.kind === 'hole' && big.kind === 'hole') {
          u.effects.push({ type: 'ring', x: big.x, y: big.y, r: 0, life: 1, max: 300, color: '255,120,255' })
          log(u, 'merge', 'Two black holes merged. Gravitational waves rattled the dashboard.')
        }
        if (a === small) break
      }
    }
  }
  if (dead.size) u.bodies = bodies.filter((b) => !dead.has(b.id))

  for (const b of u.bodies) {
    if (b.kind === 'star' && b.m >= SUPERNOVA_MASS && (b.age > 500 || b.m > SUPERNOVA_MASS * 2)) supernova(u, b)
  }

  // black holes slowly evaporate (Hawking, but make it customer friendly),
  // and a black hole that eats too much blasts most of it back out as a quasar
  for (const b of u.bodies) {
    if (b.kind !== 'hole') continue
    b.m = Math.max(20, b.m - 0.01 * timeScale)
    if (b.m > 260 && u.tick - (b.lastQuasar ?? -9999) > 300) quasar(u, b)
  }

  // civilizations
  if (!u.paused && u.tick % 20 === 0) {
    const thriving = u.civs.filter((c) => c.status === 'Thriving')
    if (thriving.length < 14 && Math.random() < 0.35) {
      const homes = u.bodies.filter((b) => b.kind === 'star' && b.m > 5 && b.m < 60 && b.age > 200 && !thriving.some((c) => c.starId === b.id))
      if (homes.length) {
        const home = pick(homes)
        const [mood, moodColor] = pick(MOODS)
        const c: Civ = { key: u.nextCiv++, name: civName(), starId: home.id, tech: 1, mood, moodColor, status: 'Thriving', bornAt: u.tick, pop: Math.floor(rand(2, 40)) }
        u.civs.unshift(c)
        log(u, 'civ', `${c.name} emerged on Star #${home.id}. They seem nice.`)
      }
    }
    for (const c of thriving) {
      const home = u.bodies.find((b) => b.id === c.starId)
      if (!home) {
        endCiv(u, c, 'Extinct', 'lost track of their star. Very embarrassing.')
        continue
      }
      c.tech = Math.min(100, c.tech + rand(0, 1.6) * timeScale)
      c.pop = Math.max(1, Math.round(c.pop * rand(0.98, 1.06)))
      if (Math.random() < 0.05) {
        const [mood, moodColor] = pick(MOODS)
        c.mood = mood
        c.moodColor = moodColor
      }
      if (c.tech >= 100 && Math.random() < 0.08) endCiv(u, c, 'Ascended', 'ascended. They left a thank-you note and a 2-star review.')
      if (Math.random() < 0.012) fileComplaint(u, c)
    }
    if (u.civs.length > 40) u.civs = u.civs.filter((c, i) => c.status === 'Thriving' || i < 30)
  }

  // the occasional shipment of fresh gas keeps a quiet universe going
  const every = u.bodies.length < 60 ? 150 : 360
  if (u.tick % every === 0 && u.tick > 0 && u.bodies.length < 260 && u.entropy < 100) {
    seedNebula(u, rand(W * 0.15, W * 0.85), rand(H * 0.15, H * 0.85), 40, true)
    log(u, 'nebula', 'A shipment of intergalactic gas arrived. Someone has to sign for it.')
  }

  // effects
  for (const e of u.effects) {
    e.life -= 0.02
    e.r = e.max * (1 - e.life)
  }
  u.effects = u.effects.filter((e) => e.life > 0)

  // entropy only goes up (we checked)
  const dustShare = u.bodies.filter((b) => b.kind === 'dust').length / Math.max(1, u.bodies.length)
  u.entropy = Math.min(100, u.entropy + 0.0025 * timeScale + dustShare * 0.0006 + u.effects.length * 0.0002)

  if (u.entropy >= 100 && !u.heatDeathLogged) {
    u.heatDeathLogged = true
    log(u, 'heat', 'Heat death reached. Please run a Big Bang to restore service.')
  }
  if (u.entropy < 100) u.heatDeathLogged = false

  u.tick++
}

export function fileComplaint(u: Universe, c: Civ, notify = true): Complaint {
  const item: Complaint = { key: u.nextComplaint++, from: c.name, starId: c.starId, text: `${c.name} of Star #${c.starId} ${pick(COMPLAINTS)}`, at: u.tick, fresh: notify }
  u.complaints.unshift(item)
  if (u.complaints.length > 25) u.complaints.length = 25
  return item
}

export function sendSign(u: Universe, civKey: number): { name: string; reply: string } | null {
  const c = u.civs.find((x) => x.key === civKey)
  if (!c || c.status !== 'Thriving') return null
  c.tech = Math.min(100, c.tech + rand(3, 12))
  const [mood, moodColor] = pick(MOODS)
  c.mood = mood
  c.moodColor = moodColor
  const reply = pick(REPLIES_TO_SIGN)
  log(u, 'sign', `A sign was sent to ${c.name}. ${reply}`)
  return { name: c.name, reply }
}

export function smiteCiv(u: Universe, civKey: number): void {
  const c = u.civs.find((x) => x.key === civKey)
  if (c && c.status === 'Thriving') endCiv(u, c, 'Extinct', 'were discontinued by management.')
}

export function summary(u: Universe) {
  let stars = 0
  let holes = 0
  let dust = 0
  let mass = 0
  for (const b of u.bodies) {
    mass += b.m
    if (b.kind === 'star') stars++
    else if (b.kind === 'hole') holes++
    else dust++
  }
  return {
    tick: u.tick,
    ageGyr: u.tick / 420,
    stars,
    holes,
    dust,
    mass,
    entropy: u.entropy,
    civs: u.civs.map((c) => ({ ...c })),
    thriving: u.civs.filter((c) => c.status === 'Thriving').length,
    events: u.events.slice(0, 14),
    complaints: u.complaints.slice(),
    counters: { ...u.counters },
    laws: { ...u.laws },
    paused: u.paused,
  }
}
