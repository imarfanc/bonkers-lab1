// The chef's review: reads your loop like a plate of food and gives it a score in chef's hats.
import { INSTRUMENTS, STEPS, type InstrumentId, type Pattern } from './kitchen.ts'

export interface Review {
  hats: number // 0 to 5, halves allowed
  dish: string
  headline: string
  notes: string[]
  signoff: string
}

const ADJECTIVE: Record<InstrumentId, string> = {
  kettle: 'Whistling',
  timer: 'Perfectly Timed',
  cutlery: 'Clattering',
  pan: 'Sizzled',
  pot: 'Lid-Slammed',
  blender: 'Puréed',
  fridge: 'Chilled',
  cupboard: 'Pine-Thumped',
}

const INGREDIENT_NOTES: Record<InstrumentId, string[]> = {
  kettle: ['The kettle arrives like a guest who has already had three coffees.', 'That whistle could strip paint. I mean this kindly.'],
  timer: ['The egg timer tells me when the dish is done. It is never done.', 'A ding of real confidence. The eggs, however, are rubber.'],
  cutlery: ['The cutlery drawer has opinions and you let it share all of them.', 'Lovely clinking. Somewhere a dishwasher weeps.'],
  pan: ['The sizzle keeps the plate warm. Good oil management.', 'You season with the frying pan like a person who owns a fire blanket.'],
  pot: ['A good heavy pot. You can hear the stock in it.', 'That lid could wake a sleeping toddler two streets over. Bold.'],
  blender: ['The blender is the chilli of this dish. A little goes a long way.', 'Pulsed, not pulverised. The banana thanks you.'],
  fridge: ['The fridge hum is the stock this whole dish is built on.', 'A deep, tired bassline. The fridge deserves a pension.'],
  cupboard: ['The cupboard door holds the kitchen together like flour holds a roux.', 'Every slam lands with the weight of an unfound snack.'],
}

function hashPattern(p: Pattern, bpm: number, swing: number): number {
  let h = 2166136261 ^ bpm ^ (swing << 8)
  for (const inst of INSTRUMENTS) {
    for (const on of p[inst.id]) {
      h ^= on ? 1 : 0
      h = Math.imul(h, 16777619)
    }
  }
  return h >>> 0
}

function pick<T>(list: T[], seed: number, salt: number): T {
  return list[(seed + salt * 7919) % list.length]
}

function course(bpm: number): string {
  if (bpm < 80) return 'Slow-Cooked Stew'
  if (bpm < 105) return 'Casserole'
  if (bpm < 130) return 'Stir-Fry'
  if (bpm < 160) return 'Flambé'
  return 'Microwave Burrito'
}

export function reviewLoop(p: Pattern, bpm: number, swing: number, muted: InstrumentId[] = []): Review {
  const seed = hashPattern(p, bpm, swing)
  const live = INSTRUMENTS.filter((i) => !muted.includes(i.id))
  const counts = live.map((i) => ({ id: i.id, n: p[i.id].filter(Boolean).length })).filter((c) => c.n > 0)
  const total = counts.reduce((s, c) => s + c.n, 0)

  if (total === 0) {
    const allMuted = INSTRUMENTS.some((i) => p[i.id].some(Boolean))
    return {
      hats: 0,
      dish: allMuted ? 'Staff Meal (Nobody Came)' : 'An Empty Plate',
      headline: allMuted
        ? 'Every appliance that had a part is on a tea break. I am eating crackers in silence.'
        : 'You have served me a clean plate and the sound of my own disappointment.',
      notes: allMuted
        ? ['Unmute someone. The fridge is right there, humming to itself.']
        : ['Not a single pot was harmed. That is the problem.', 'Tap a few squares on the grid. Even toast starts with bread.'],
      signoff: 'Come back when something is on the hob.',
    }
  }

  const density = total / (live.length * STEPS)
  const offbeat = counts.reduce((s, c) => s + p[c.id].filter((on, i) => on && i % 2 === 1).length, 0) / total
  const downbeat = live.some((i) => p[i.id][0])
  const ranked = [...counts].sort((a, b) => b.n - a.n)
  const star = ranked[0].id
  const second = ranked[1]?.id
  const hog = ranked[0].n / total

  let hats = 1
  const notes: string[] = []

  if (counts.length >= 3 && counts.length <= 6) hats += 1
  else if (counts.length === 7) {
    hats += 0.5
    notes.push('Seven appliances going at once. Busy kitchen, but nobody has caught fire yet.')
  }
  else if (counts.length <= 2) {
    notes.push('Only ' + counts.length + (counts.length === 1 ? ' ingredient' : ' ingredients') + '. Minimalist, or did the shop close?')
  } else if (counts.length === 8) {
    notes.push('Every appliance at once. This is not a dish, it is a house fire with rhythm.')
  }

  if (density > 0.55) {
    hats -= 1.5
    notes.push('Far too busy. Even the fridge asked for a moment of quiet.')
  } else if (density < 0.07) {
    notes.push('Sparse. I have seen more going on in an unplugged toaster.')
  } else if (density >= 0.1 && density <= 0.3) {
    hats += 1
  } else if (density > 0.3) {
    hats += 0.5
    notes.push('Generous portions. I will need a lie down after this.')
  }

  if (downbeat) hats += 0.5
  else notes.push('Nothing on the first step. The meal starts without a plate under it.')

  if (density <= 0.55 && offbeat > 0.25 && offbeat < 0.6) {
    hats += 0.5
    notes.push('Nice off-beat seasoning. There is a groove under the gravy.')
  } else if (offbeat <= 0.1 && total > 4) {
    notes.push('Everything lands on the even steps. Very tidy. Very school dinner.')
  }

  if (hog > 0.5 && counts.length > 1) {
    hats -= 0.5
    notes.push('One appliance is hogging the hob. Share the gas.')
  }

  if (counts.some((c) => c.id === 'pot') && (p.pot[4] || p.pot[12])) {
    hats += 0.5
    notes.push('The pot lid lands on the backbeat. Textbook. I would frame this lid.')
  }

  const garnish = counts.find((c) => (c.id === 'kettle' || c.id === 'timer') && c.n <= 2 && p[c.id].every((on, i) => !on || i % 4 === 0))
  if (garnish) {
    hats += 0.5
    notes.push(garnish.id === 'kettle' ? 'The kettle used as a garnish. Restraint! I am moved.' : 'One ding of the egg timer, placed like a sprig of parsley.')
  }

  if (swing >= 15 && swing <= 45) {
    notes.push('That swing gives it a lazy Sunday shuffle. Very brunch.')
  }
  if (swing > 50) notes.push('So much swing the plates are sliding off the table.')
  if (bpm >= 160) notes.push('At this speed the dish is cooked before it is served. Microwave energy.')
  if (bpm < 70) notes.push('Slow enough to braise a whole shoulder of lamb between beats.')

  notes.push(pick(INGREDIENT_NOTES[star], seed, 1))
  if (second) notes.push(pick(INGREDIENT_NOTES[second], seed, 2))

  hats = Math.max(0.5, Math.min(5, Math.round(hats * 2) / 2))

  const dish = [ADJECTIVE[star], second ? ADJECTIVE[second] : null, course(bpm)].filter(Boolean).join(' ')

  const headlines: string[] =
    hats >= 4.5
      ? ['I took my hat off. Then I put on a second, larger hat.', 'Exquisite. I have asked the cupboard door for its autograph.']
      : hats >= 3.5
        ? ['A confident plate. I would order this again, with extra lid.', 'Warm, balanced, a little noisy. Like a good family dinner.']
        : hats >= 2.5
          ? ['Edible. Respectable. My aunt would call it "interesting".', 'It is fine. It is a perfectly fine loop. I am fine.']
          : ['The kitchen is still standing, which is the best I can say.', 'I have tasted this before, at a fire drill.']

  const signoffs = [
    'Yes, chef.',
    'Tip your fridge.',
    'Service! SERVICE!',
    'Please wash the pot before the next loop.',
    'I will be back for dessert.',
  ]

  return {
    hats,
    dish,
    headline: pick(headlines, seed, 3),
    notes: notes.slice(-5),
    signoff: pick(signoffs, seed, 4),
  }
}
