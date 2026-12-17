// Instrument list, preset loops and the grid shape. No browser APIs here, so node can test it.

export type InstrumentId = 'kettle' | 'timer' | 'cutlery' | 'pan' | 'pot' | 'blender' | 'fridge' | 'cupboard'

export interface Instrument {
  id: InstrumentId
  name: string
  section: string
  color: string
  hint: string
}

export const STEPS = 16

export const INSTRUMENTS: Instrument[] = [
  { id: 'kettle', name: 'Kettle', section: 'Woodwind (steam)', color: '#0ea5e9', hint: 'A whistle that rises as it boils. Plays in the key of Tea.' },
  { id: 'timer', name: 'Egg Timer', section: 'Bells', color: '#eab308', hint: 'Ding. The eggs are done. They were done twenty minutes ago.' },
  { id: 'cutlery', name: 'Cutlery', section: 'Percussion (drawer)', color: '#94a3b8', hint: 'Forks and spoons clinking. Knives refused to take part.' },
  { id: 'pan', name: 'Frying Pan', section: 'Hi-hat (oil)', color: '#f97316', hint: 'A short sizzle of hot oil. Stand back.' },
  { id: 'pot', name: 'Big Pot', section: 'Snare (lid)', color: '#a16207', hint: 'A lid dropped on a stock pot. Wakes the whole house.' },
  { id: 'blender', name: 'Blender', section: 'Synth (pulse)', color: '#d946ef', hint: 'Half a second of smoothie. Do not put the spoon in.' },
  { id: 'fridge', name: 'Fridge', section: 'Bass (hum)', color: '#14b8a6', hint: 'A deep tired hum. The fridge has been working since 2009.' },
  { id: 'cupboard', name: 'Cupboard Door', section: 'Kick (pine)', color: '#78350f', hint: 'A cupboard slammed shut by someone who did not find the snacks.' },
]

export type Pattern = Record<InstrumentId, boolean[]>

export function emptyPattern(): Pattern {
  const p = {} as Pattern
  for (const inst of INSTRUMENTS) p[inst.id] = Array<boolean>(STEPS).fill(false)
  return p
}

/** Build a row from a string like "x...x...x...x..." (x = hit). */
function row(s: string): boolean[] {
  const out = Array<boolean>(STEPS).fill(false)
  for (let i = 0; i < STEPS && i < s.length; i++) out[i] = s[i] === 'x'
  return out
}

export interface Preset {
  key: string
  name: string
  bpm: number
  swing: number
  blurb: string
  rows: Partial<Record<InstrumentId, string>>
}

export const PRESETS: Preset[] = [
  {
    key: 'roast',
    name: 'Sunday Roast',
    bpm: 96,
    swing: 10,
    blurb: 'A steady classic. Cupboard on the beat, lid on the backbeat, gravy on everything.',
    rows: {
      cupboard: 'x.......x.x.....',
      pot: '....x.......x...',
      pan: 'x.x.x.x.x.x.x.x.',
      fridge: 'x.....x.....x...',
      timer: 'x...............',
    },
  },
  {
    key: 'rush',
    name: 'Breakfast Rush',
    bpm: 132,
    swing: 0,
    blurb: 'Six orders of toast, four of eggs and one person who wants it "surprise me".',
    rows: {
      cupboard: 'x...x...x...x...',
      pan: '.xxx.xxx.xxx.xxx',
      pot: '....x.......x..x',
      cutlery: 'x..x..x...x..x..',
      kettle: '..............x.',
      timer: '........x.......',
    },
  },
  {
    key: 'midnight',
    name: 'Midnight Snack',
    bpm: 72,
    swing: 35,
    blurb: 'The fridge light is the only light. Someone is eating cheese straight from the block.',
    rows: {
      fridge: 'x..x....x..x.x..',
      cupboard: 'x.........x.....',
      cutlery: '......x.......x.',
      pan: '..x...x...x...x.',
      timer: '............x...',
    },
  },
  {
    key: 'smoothie',
    name: 'Smoothie Rave',
    bpm: 150,
    swing: 0,
    blurb: 'Blender on full, kettle screaming, a banana is doing its best.',
    rows: {
      cupboard: 'x...x...x...x...',
      blender: '..x...x...x.x.x.',
      pan: 'xxxxxxxxxxxxxxxx',
      pot: '....x.......x...',
      kettle: 'x.......x.......',
      fridge: 'x.x.....x.x.....',
    },
  },
  {
    key: 'washing',
    name: 'Washing-Up Waltz',
    bpm: 108,
    swing: 20,
    blurb: 'One-two-three, one-two-three, who left the lasagne dish to soak for a week?',
    rows: {
      cupboard: 'x.....x.....x...',
      cutlery: '..x.x...x.x...x.',
      timer: 'x...........x...',
      fridge: 'x.....x.....x...',
      kettle: '......x.........',
    },
  },
]

export function presetPattern(preset: Preset): Pattern {
  const p = emptyPattern()
  for (const inst of INSTRUMENTS) {
    const r = preset.rows[inst.id]
    if (r) p[inst.id] = row(r)
  }
  return p
}

/** Small seeded random so "Raid the pantry" can be tested and stays sensible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A random loop that still sounds like a loop: each instrument has its own appetite. */
export function pantryRaid(seed: number): Pattern {
  const rand = mulberry32(seed)
  const appetite: Record<InstrumentId, number> = {
    kettle: 0.06, timer: 0.06, cutlery: 0.22, pan: 0.5, pot: 0.15, blender: 0.18, fridge: 0.2, cupboard: 0.22,
  }
  const p = emptyPattern()
  for (const inst of INSTRUMENTS) {
    for (let s = 0; s < STEPS; s++) {
      const onBeat = s % 4 === 0 ? 1.8 : s % 2 === 0 ? 1.1 : 0.7
      p[inst.id][s] = rand() < appetite[inst.id] * onBeat
    }
  }
  p.cupboard[0] = true
  if (!p.pot.some(Boolean)) p.pot[12] = true
  return p
}

export function countHits(p: Pattern): number {
  let n = 0
  for (const inst of INSTRUMENTS) for (const on of p[inst.id]) if (on) n++
  return n
}
