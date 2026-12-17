// The rules of the Haunted Elevator. Plain data and functions, no DOM, so it runs in node too.

export interface FloorDef {
  id: string
  label: string
  short: string
  /** The shift (level) on which the floor appears. */
  unlock: number
  scene: string
  blurb: string
  /** Hallway colour behind the doors. */
  tint: string
}

// Bottom to top.
export const FLOORS: FloorDef[] = [
  { id: 'bminus', label: 'B-minus', short: 'B−', unlock: 4, scene: '🕳️', tint: '#14180f', blurb: 'Below the basement\u2019s basement. Smells like a Tuesday that never ended.' },
  { id: 'm4', label: 'Floor -4', short: '-4', unlock: 3, scene: '🔁', tint: '#1b1626', blurb: 'Floor minus four. Everyone walks backwards here and insists you are the one doing it wrong.' },
  { id: 'b', label: 'Basement', short: 'B', unlock: 1, scene: '🔥', tint: '#2a140c', blurb: 'The boiler room. The boiler sighs whenever you look at it.' },
  { id: 'l', label: 'Lobby', short: 'L', unlock: 1, scene: '🛎️', tint: '#2a2414', blurb: 'Marble lobby. The doorman went on break in 1931 and is still technically on it.' },
  { id: '2', label: 'Floor 2', short: '2', unlock: 1, scene: '🖼️', tint: '#221a14', blurb: 'The portrait gallery. The eyes follow you. So do the frames.' },
  { id: '3', label: 'Floor 3', short: '3', unlock: 1, scene: '🫖', tint: '#16201a', blurb: 'A tea room where the tea has been steeping for ninety years. It is very strong now.' },
  { id: '4', label: 'Floor 4', short: '4', unlock: 1, scene: '🧶', tint: '#24141c', blurb: 'The knitting circle. They are knitting something enormous and they will not say what.' },
  { id: 'forgot', label: 'The floor you forgot', short: '?', unlock: 6, scene: '🫥', tint: '#1a1a1a', blurb: 'You have definitely been here before. You cannot remember when. Neither can the floor.' },
  { id: '5', label: 'Floor 5', short: '5', unlock: 1, scene: '📚', tint: '#1a1810', blurb: 'The library. Everything is overdue since 1902. The fines have become self-aware.' },
  { id: '6', label: 'Floor 6', short: '6', unlock: 2, scene: '🎻', tint: '#1c1220', blurb: 'The ballroom. A string quartet plays one note, forever, beautifully.' },
  { id: '7', label: 'Floor 7', short: '7', unlock: 2, scene: '🪞', tint: '#141c22', blurb: 'The hall of mirrors. You have no reflection. Everyone else has two.' },
  { id: '13', label: 'Floor 13', short: '13', unlock: 2, scene: '🕯️', tint: '#201608', blurb: 'Floors 8 to 12 were never built. Floor 13 was never not built.' },
  { id: '13h', label: 'Floor 13½', short: '13½', unlock: 5, scene: '🚪', tint: '#1a1410', blurb: 'A crawlspace with a reception desk. Mind your head. Mind everyone\u2019s head.' },
  { id: 'roof', label: 'The Roof', short: 'R', unlock: 3, scene: '🌕', tint: '#0e1424', blurb: 'The roof. The moon is closer than it should be, and it wants to chat.' },
  { id: 'inf', label: 'Floor ∞', short: '∞', unlock: 7, scene: '♾️', tint: '#0c0c14', blurb: 'Floor infinity. Mostly corridor. Some of it is lunch.' },
]

export const floorById = (id: string): FloorDef => FLOORS.find((f) => f.id === id) ?? FLOORS[3]
export const activeFloors = (level: number) => FLOORS.filter((f) => f.unlock <= level).map((f) => f.id)

export type Quirk = 'normal' | 'impatient' | 'fickle' | 'shy' | 'heavy'

export const QUIRK_INFO: Record<Quirk, string> = {
  normal: 'An ordinary ghost, as these things go.',
  impatient: 'Impatient: loses patience twice as fast.',
  fickle: 'Fickle: will change their mind once, mid-ride.',
  shy: 'Shy: only gets into an empty car.',
  heavy: 'Heavy: takes up two spaces.',
}

interface Archetype {
  kind: string
  name: string
  accessory: string
  hue: number
  quirk: Quirk
  minLevel: number
  headless?: boolean
  lines: string[]
}

export const ARCHETYPES: Archetype[] = [
  { kind: 'lady', name: 'The Victorian Lady', accessory: '👒', hue: 290, quirk: 'normal', minLevel: 1, lines: ['{floor}, please. I left my tea there in 1887.', '{floor}, and do hurry. I am late for my own séance.'] },
  { kind: 'accountant', name: 'The Headless Accountant', accessory: '🧮', hue: 200, quirk: 'normal', minLevel: 1, headless: true, lines: ['{floor}. I would point at the button, but, well.', 'Take me to {floor}. My head is in a filing cabinet there.'] },
  { kind: 'intern', name: 'A Poltergeist Intern', accessory: '☕', hue: 30, quirk: 'impatient', minLevel: 1, lines: ['{floor}! Sorry. {floor}. My first haunting starts in five minutes.', '{floor}, quick, I have to rattle some chains for my manager.'] },
  { kind: 'armour', name: 'A Very Polite Suit of Armour', accessory: '🛡️', hue: 220, quirk: 'normal', minLevel: 1, lines: ['Good evening. {floor}, if it is no trouble. *clank*', '{floor}, kind operator. I shall try not to rust on your carpet.'] },
  { kind: 'cat', name: 'The Cat Who Came Back (Again)', accessory: '🐾', hue: 45, quirk: 'fickle', minLevel: 1, lines: ['Mrrp. ({floor}. Probably.)', 'Meow. (I want {floor}. Until I don\u2019t.)'] },
  { kind: 'shy', name: 'The Shy Ghost', accessory: '🫣', hue: 160, quirk: 'shy', minLevel: 2, lines: ['Um. {floor}? Only if nobody else is in there.', '\u2026{floor}. Sorry. Is the car empty? Sorry.'] },
  { kind: 'piano', name: 'The Ghost of a Grand Piano', accessory: '🎹', hue: 0, quirk: 'heavy', minLevel: 2, lines: ['PLONK. ({floor}, please. I take up two spaces. I am a piano.)', 'DOOONG. (To {floor}. I was pushed down the stairs in 1956. Long story.)'] },
  { kind: 'tourist', name: 'A Ghost on Holiday', accessory: '📷', hue: 120, quirk: 'fickle', minLevel: 2, lines: ['Is {floor} nice? Let\u2019s do {floor}.', '{floor}! I read about it in a guidebook that does not exist.'] },
  { kind: 'banshee', name: 'A Banshee with a Cold', accessory: '🧣', hue: 340, quirk: 'impatient', minLevel: 3, lines: ['{floor}, and if you are slow I will scream. It will be hoarse, but I will scream.', '*sniff* {floor}. Don\u2019t make me wail, it hurts my throat.'] },
  { kind: 'operator', name: 'The Previous Operator', accessory: '🧢', hue: 90, quirk: 'normal', minLevel: 3, lines: ['{floor}. And stop leaning on the 13 button, I can see the fingerprints.', '{floor}. I ran this car for sixty years. Watch the brake.'] },
  { kind: 'twin', name: 'One of the Twins', accessory: '🎀', hue: 260, quirk: 'shy', minLevel: 4, lines: ['{floor}. The other twin is already there. Or are they here? We forget.', '{floor}. Come play with us. No, wait, just drive.'] },
  { kind: 'wardrobe', name: 'A Haunted Wardrobe', accessory: '🚪', hue: 25, quirk: 'heavy', minLevel: 4, lines: ['CREAK. ({floor}. There is a whole other ghost inside me. Do not ask.)'] },
]

export const CAPACITY = 4

export interface Ghost {
  id: number
  kind: string
  name: string
  accessory: string
  hue: number
  headless: boolean
  quirk: Quirk
  from: string
  to: string
  patience: number
  state: 'waiting' | 'riding'
  line: string
  changed: boolean
  size: number
}

export type Phase = 'open' | 'closing' | 'closed' | 'moving' | 'opening'

export interface GameState {
  level: number
  floors: string[]
  /** Position of the car as an index into floors; fractional while moving. */
  pos: number
  target: string | null
  phase: Phase
  /** 0 closed, 1 open. */
  door: number
  ghosts: Ghost[]
  nextId: number
  spawnIn: number
  ecto: number
  delivered: number
  shiftDelivered: number
  streak: number
  bestStreak: number
  bulbs: number
  haunts: number
  time: number
  scramble: number
  scrambleSeed: number
  over: boolean
  /** Ghost ids already told about a full car or a crowded car at this stop. */
  noticed: number[]
}

export type GameEvent =
  | { type: 'spawn'; ghost: Ghost }
  | { type: 'board'; ghost: Ghost }
  | { type: 'deliver'; ghost: Ghost; reward: number }
  | { type: 'haunt'; ghost: Ghost }
  | { type: 'fickle'; ghost: Ghost; was: string }
  | { type: 'refuse'; ghost: Ghost; reason: 'full' | 'shy' }
  | { type: 'depart' }
  | { type: 'pass'; floor: string }
  | { type: 'arrive'; floor: string }
  | { type: 'levelUp'; level: number; unlocked: string[] }
  | { type: 'gameOver' }

export const MAX_BULBS = 5
export const DOOR_TIME = 0.55
export const SPEED = 1.7 // floors per second

export const needed = (level: number) => 4 + level * 2
export const drainRate = (level: number) => 1 / Math.max(16, 42 - level * 3.5)
export const spawnInterval = (level: number) => Math.max(2.4, 8.5 - level * 0.85)
export const maxWaiting = (level: number) => Math.min(9, 2 + level)

const QUIRK_DRAIN: Record<Quirk, number> = { normal: 1, impatient: 1.9, fickle: 1, shy: 0.8, heavy: 0.9 }

export const SHIFT_NAMES = ['The Graveyard Shift', 'The Witching Hour', 'Past Three A.M.', 'The Long Night', 'The Night That Will Not End', 'Time Has Lost Meaning', 'Floor ∞ Is Open']
export const shiftName = (level: number) => SHIFT_NAMES[level - 1] ?? `Shift ${level}: Somehow Later`

export const LEVEL_NEWS: Record<number, string> = {
  2: 'Floors 6, 7 and 13 have opened. The building insists they were always there. Shy ghosts and a piano have moved in.',
  3: 'Floor -4 and the Roof are open. Ghosts who run out of patience can now possess your button panel.',
  4: 'B-minus has opened. Nobody knows how far down it goes. About one floor, it turns out.',
  5: 'Floor 13½ is open. Mind your head.',
  6: 'The floor you forgot is back. You do not remember adding it. That is rather the point.',
  7: 'Floor ∞ is open. It is a very long way up. It is also exactly one floor up.',
}
export const levelNews = (level: number) => LEVEL_NEWS[level] ?? 'Everything is a little faster. The ghosts have heard you are good at this.'

export function newGame(): GameState {
  const floors = activeFloors(1)
  return {
    level: 1,
    floors,
    pos: floors.indexOf('l'),
    target: null,
    phase: 'open',
    door: 1,
    ghosts: [],
    nextId: 1,
    spawnIn: 1.2,
    ecto: 0,
    delivered: 0,
    shiftDelivered: 0,
    streak: 0,
    bestStreak: 0,
    bulbs: MAX_BULBS,
    haunts: 0,
    time: 0,
    scramble: 0,
    scrambleSeed: 1,
    over: false,
    noticed: [],
  }
}

/** The floor the car is stopped at, or null between floors. */
export function stoppedAt(s: GameState): string | null {
  if (s.phase === 'moving') return null
  return s.floors[Math.round(s.pos)] ?? null
}

/** The floor nearest the car, for the dial and the shaft map. */
export const nearestFloor = (s: GameState) => s.floors[Math.max(0, Math.min(s.floors.length - 1, Math.round(s.pos)))]

export type PressResult = 'going' | 'here' | 'opening' | 'ignored'

export function press(s: GameState, id: string): PressResult {
  if (s.over) return 'ignored'
  const idx = s.floors.indexOf(id)
  if (idx < 0) return 'ignored'
  if (s.phase === 'moving') {
    s.target = id
    return 'going'
  }
  if (Math.round(s.pos) === idx) {
    if (s.phase === 'open') return 'here'
    if (s.phase === 'opening') return 'here'
    s.target = null
    s.phase = 'opening'
    return 'opening'
  }
  s.target = id
  if (s.phase === 'open' || s.phase === 'opening') startClosing(s)
  else if (s.phase === 'closed') s.phase = 'moving'
  return 'going'
}

function startClosing(s: GameState) {
  s.phase = 'closing'
  s.noticed = []
}

export function openDoors(s: GameState) {
  if (s.over) return
  if (s.phase === 'closed' || s.phase === 'closing') {
    s.target = null
    s.phase = 'opening'
  }
}

export function closeDoors(s: GameState) {
  if (s.over) return
  if (s.phase === 'open' || s.phase === 'opening') startClosing(s)
}

const pickIndex = (r: () => number, n: number) => Math.min(n - 1, Math.floor(r() * n))

function weightedFloor(s: GameState, r: () => number, exclude: string[]): string {
  const options = s.floors.filter((f) => !exclude.includes(f))
  // The newest, strangest floors are the most popular. Ghosts love a novelty.
  const weights = options.map((f) => 1 + (floorById(f).unlock > 1 ? 0.6 + floorById(f).unlock * 0.15 : 0))
  let total = weights.reduce((a, b) => a + b, 0) * r()
  for (let i = 0; i < options.length; i++) {
    total -= weights[i]
    if (total <= 0) return options[i]
  }
  return options[options.length - 1]
}

export function spawnGhost(s: GameState, r: () => number): Ghost {
  const pool = ARCHETYPES.filter((a) => a.minLevel <= s.level)
  const a = pool[pickIndex(r, pool.length)]
  const here = s.phase === 'open' || s.phase === 'opening' ? [nearestFloor(s)] : []
  const from = weightedFloor(s, r, here)
  const to = weightedFloor(s, r, [from])
  const ghost: Ghost = {
    id: s.nextId++,
    kind: a.kind,
    name: a.name,
    accessory: a.accessory,
    hue: (a.hue + Math.floor(r() * 30) - 15 + 360) % 360,
    headless: !!a.headless,
    quirk: a.quirk,
    from,
    to,
    patience: 1,
    state: 'waiting',
    line: a.lines[pickIndex(r, a.lines.length)].split('{floor}').join(floorById(to).label),
    changed: false,
    size: a.quirk === 'heavy' ? 2 : 1,
  }
  s.ghosts.push(ghost)
  return ghost
}

export const load = (s: GameState) => s.ghosts.reduce((n, g) => n + (g.state === 'riding' ? g.size : 0), 0)

function exchange(s: GameState, ev: GameEvent[]) {
  const here = stoppedAt(s)
  if (!here) return
  // Off first
  for (const g of [...s.ghosts]) {
    if (g.state !== 'riding' || g.to !== here) continue
    s.ghosts = s.ghosts.filter((x) => x.id !== g.id)
    const reward = Math.round((10 + 40 * g.patience) * (1 + 0.25 * (s.level - 1))) + s.streak * 3
    s.ecto += reward
    s.delivered++
    s.shiftDelivered++
    s.streak++
    s.bestStreak = Math.max(s.bestStreak, s.streak)
    ev.push({ type: 'deliver', ghost: g, reward })
  }
  // Then on, longest-waiting first
  const waiting = s.ghosts.filter((g) => g.state === 'waiting' && g.from === here).sort((a, b) => a.patience - b.patience)
  for (const g of waiting) {
    const used = load(s)
    if (g.quirk === 'shy' && used > 0) {
      if (!s.noticed.includes(g.id)) {
        s.noticed.push(g.id)
        ev.push({ type: 'refuse', ghost: g, reason: 'shy' })
      }
      continue
    }
    if (used + g.size > CAPACITY) {
      if (!s.noticed.includes(g.id)) {
        s.noticed.push(g.id)
        ev.push({ type: 'refuse', ghost: g, reason: 'full' })
      }
      continue
    }
    g.state = 'riding'
    g.patience = Math.min(1, g.patience + 0.15)
    ev.push({ type: 'board', ghost: g })
  }
  // A finished shift
  if (s.shiftDelivered >= needed(s.level)) {
    const before = new Set(s.floors)
    s.level++
    s.shiftDelivered = 0
    s.bulbs = Math.min(MAX_BULBS, s.bulbs + 1)
    s.floors = activeFloors(s.level)
    s.pos = s.floors.indexOf(here)
    ev.push({ type: 'levelUp', level: s.level, unlocked: s.floors.filter((f) => !before.has(f)) })
  }
}

export function step(s: GameState, dt: number, r: () => number): GameEvent[] {
  const ev: GameEvent[] = []
  if (s.over) return ev
  s.time += dt
  if (s.scramble > 0) s.scramble = Math.max(0, s.scramble - dt)

  switch (s.phase) {
    case 'closing':
      s.door -= dt / DOOR_TIME
      if (s.door <= 0) {
        s.door = 0
        const ti = s.target ? s.floors.indexOf(s.target) : -1
        if (ti >= 0 && ti !== Math.round(s.pos)) {
          s.phase = 'moving'
          ev.push({ type: 'depart' })
        } else {
          s.phase = 'closed'
          s.target = null
        }
      }
      break
    case 'opening':
      s.door += dt / DOOR_TIME
      if (s.door >= 1) {
        s.door = 1
        s.phase = 'open'
      }
      break
    case 'moving': {
      const ti = s.target ? s.floors.indexOf(s.target) : -1
      if (ti < 0) {
        s.phase = 'closed'
        s.target = null
        s.pos = Math.round(s.pos)
        break
      }
      const before = s.pos
      const dir = Math.sign(ti - s.pos)
      s.pos += dir * SPEED * dt
      if ((dir > 0 && s.pos >= ti) || (dir < 0 && s.pos <= ti) || dir === 0) {
        s.pos = ti
        s.phase = 'opening'
        s.target = null
        ev.push({ type: 'arrive', floor: s.floors[ti] })
      } else if (Math.round(before) !== Math.round(s.pos)) {
        ev.push({ type: 'pass', floor: s.floors[Math.round(s.pos)] })
      }
      break
    }
    default:
      break
  }

  if (s.phase === 'open') exchange(s, ev)

  const drain = drainRate(s.level)
  for (const g of [...s.ghosts]) {
    g.patience -= drain * QUIRK_DRAIN[g.quirk] * (g.state === 'riding' ? 0.55 : 1) * dt
    if (g.state === 'riding' && g.quirk === 'fickle' && !g.changed && g.patience < 0.62) {
      const was = g.to
      const here = nearestFloor(s)
      const options = s.floors.filter((f) => f !== was && f !== here)
      if (options.length) {
        g.to = options[pickIndex(r, options.length)]
        g.changed = true
        ev.push({ type: 'fickle', ghost: g, was })
      }
    }
    if (g.patience <= 0) {
      s.ghosts = s.ghosts.filter((x) => x.id !== g.id)
      s.bulbs--
      s.haunts++
      s.streak = 0
      if (s.level >= 3) {
        s.scramble = 6
        s.scrambleSeed++
      }
      ev.push({ type: 'haunt', ghost: g })
    }
  }

  if (s.bulbs <= 0) {
    s.bulbs = 0
    s.over = true
    ev.push({ type: 'gameOver' })
    return ev
  }

  s.spawnIn -= dt
  if (s.spawnIn <= 0) {
    const waitingCount = s.ghosts.filter((g) => g.state === 'waiting').length
    if (waitingCount < maxWaiting(s.level)) ev.push({ type: 'spawn', ghost: spawnGhost(s, r) })
    s.spawnIn = spawnInterval(s.level) * (0.7 + r() * 0.6)
  }
  return ev
}

/** Deterministic shuffle, for a possessed panel. */
export function shuffled<T>(list: T[], seed: number): T[] {
  const out = [...list]
  let a = seed * 9301 + 49297
  for (let i = out.length - 1; i > 0; i--) {
    a = (a * 9301 + 49297) % 233280
    const j = Math.floor((a / 233280) * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** The building clock: the shift starts at 11:47 PM and one minute passes every two seconds. */
export function clock(time: number): string {
  const minutes = (23 * 60 + 47 + Math.floor(time / 2)) % (24 * 60)
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
