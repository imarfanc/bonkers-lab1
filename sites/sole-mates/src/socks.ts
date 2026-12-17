// Everything about socks: what they look like, who they are, and who they like.

export type Pattern = 'plain' | 'stripes' | 'dots' | 'argyle' | 'zigzag'
export type Length = 'ankle' | 'crew' | 'knee-high'

export interface SockLook {
  color: string
  accent: string
  pattern: Pattern
  length: Length
  holes: number
}

export interface SockProfile extends SockLook {
  id: number
  name: string
  washes: number
  lastSeen: string
  bio: string
  interests: string[]
  lookingFor: string
  /** some socks are, it turns out, already in a pair */
  secretlyPaired: boolean
}

export interface ChatMessage {
  from: 'me' | 'them'
  text: string
  at: number
}

export const PATTERNS: Pattern[] = ['plain', 'stripes', 'dots', 'argyle', 'zigzag']
export const LENGTHS: Length[] = ['ankle', 'crew', 'knee-high']
export const LOOKING_FOR = ['A matching pair', 'Something casual', 'Just laundry buddies', 'Revenge on the dryer', 'A foot to call home']

const COLORS = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#8338ec', '#ff7b00', '#3a86ff', '#9b5de5', '#f15bb5', '#00bbf9', '#2b2d42', '#e9c46a', '#f4a261', '#a8dadc', '#6d597a']
const ACCENTS = ['#ffffff', '#2b2d42', '#ffd166', '#ef476f', '#06d6a0', '#f1faee']

const FIRST = ['Sir', 'Lady', 'Captain', 'Professor', 'Little', 'Big', 'Count', 'Auntie', 'Lil', 'Doctor', 'Madame', 'Señor']
const NAMES = ['Toesworth', 'Heelda', 'Cottonella', 'Darnell', 'Fuzzbert', 'Elastica', 'Lintony', 'Wooliam', 'Socrates', 'Threadrick', 'Cuffy', 'Nylonna', 'Pilly', 'Stitch McGee', 'Baggins', 'Ankleton']
const LAST_SEEN = [
  'behind the dryer, 2 days ago',
  'under the bed, emotionally',
  'inside a fitted sheet',
  'at the bottom of a gym bag',
  'in the dog\'s mouth',
  'on a stranger\'s radiator',
  'in a pillowcase, hiding',
  'in the lost and found since 2019',
  'stuck to a sweater by static',
  'on the wrong foot, briefly',
]
const BIOS = [
  'My other half went into the dryer and never came out. I still leave the lint trap open for them.',
  'Looking for someone who doesn\'t mind a little heel wear. I\'ve walked a lot of miles.',
  'Allergic to sandals. Will not explain further.',
  'I\'ve been worn inside out and I\'ve seen things.',
  'Big believer in fate, fabric softener and long walks to the fridge.',
  'Recently single after my partner was "borrowed" by a roommate.',
  'I\'m a left sock, but I\'m open to anything.',
  'Not here for a hamper hookup. I want something that survives the spin cycle.',
  'Former Christmas stocking. Ask me about my glory days.',
  'If you can\'t handle me at my most static, you don\'t deserve me fresh out of the wash.',
  'Have a hole? Me too. Let\'s be holey together.',
  'Just a crew sock trying to find my crew.',
]
const INTERESTS = ['Laundry day', 'Toe yoga', 'Static cling', 'Tumble drying', 'Hiking boots', 'Sock puppetry', 'Bare floors', 'Warm radiators', 'Folding (badly)', 'Slippers', 'Lint art', 'Ironing (no)', 'Hot tubs', 'Sliding on hardwood']

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]
const pickMany = <T,>(arr: readonly T[], n: number): T[] => [...arr].sort(() => Math.random() - 0.5).slice(0, n)

let nextId = 1

export function randomSock(): SockProfile {
  return {
    id: nextId++,
    name: `${pick(FIRST)} ${pick(NAMES)}`,
    color: pick(COLORS),
    accent: pick(ACCENTS),
    pattern: pick(PATTERNS),
    length: pick(LENGTHS),
    holes: Math.random() < 0.6 ? 0 : Math.floor(rnd(1, 4)),
    washes: Math.floor(rnd(1, 340)),
    lastSeen: pick(LAST_SEEN),
    bio: pick(BIOS),
    interests: pickMany(INTERESTS, 3),
    lookingFor: pick(LOOKING_FOR),
    secretlyPaired: Math.random() < 0.08,
  }
}

function hue(hex: string): number {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  if (max === min) return 0
  const d = max - min
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  h *= 60
  return h
}

/** How well two socks would pair, 0 to 100. Science has not reviewed this. */
export function pairPotential(me: SockLook, them: SockLook): number {
  const dh = Math.abs(hue(me.color) - hue(them.color))
  const colorScore = 1 - Math.min(dh, 360 - dh) / 180
  let score = 30 * colorScore
  if (me.pattern === them.pattern) score += 30
  if (me.length === them.length) score += 25
  score += 10 - Math.abs(me.holes - them.holes) * 4
  if (me.accent === them.accent) score += 5
  return Math.max(3, Math.min(99, Math.round(score)))
}

const OPENERS = [
  'Hey. Are you a dryer? Because you just made me disappear.',
  'Is it hot in here or is the heater on full again?',
  'I knew we\'d match the moment I saw your heel.',
  'So... left or right?',
  'Finally, someone who gets me. Most socks only want feet.',
]

const REPLIES: [RegExp, string[]][] = [
  [/dryer|dry|heat|tumble/i, ['Please don\'t say that word. I lost my brother in there.', 'The dryer is a portal. I\'ve seen the other side. It\'s just more lint.']],
  [/wash|clean|laundry|machine/i, ['Laundry day is our love language.', 'I\'ve been through 200 washes and I\'d go through 200 more with you.']],
  [/foot|feet|toe/i, ['Feet come and go. Pairs are forever.', 'Whose foot are we talking about? I need to know if I should be jealous.']],
  [/hole/i, ['Everyone has holes. Mine are just better ventilated.', 'Honestly, the holes are where the personality gets in.']],
  [/love|cute|like you|heart/i, ['Stop, you\'re making my elastic go weak.', 'I think I\'m falling for you. Or I slipped off the radiator. Hard to tell.']],
  [/date|meet|dinner|drink/i, ['Meet me in the top drawer at 8. Wear something matching.', 'How about the hamper? It\'s quiet on Tuesdays.']],
  [/shoe|boot|sandal/i, ['I\'m not ready to meet the shoes yet.', 'Sandals are a red flag. You\'re not with sandals, are you?']],
]
const FALLBACK = [
  'Haha. Sorry, I was folded.',
  'That\'s so true. Wait, which way is up when you\'re balled up?',
  'Tell me more, I\'m all toes.',
  'I\'ve never felt so understood by a garment.',
  'Wait, are you also allergic to sandals?',
  'Mm. I\'m a bit static-y today, can you repeat that?',
]

export const opener = () => pick(OPENERS)

export function sockReply(text: string): string {
  for (const [re, lines] of REPLIES) if (re.test(text)) return pick(lines)
  return pick(FALLBACK)
}

export const DRYER_HEADLINES = [
  'The Dryer has taken another sock. Its profile has been archived.',
  'A single sock was spotted in a sewer grate. Authorities are not involved.',
  'Breaking: the Dryer has declined to comment.',
  'Local washing machine admits nothing.',
  'Rumors of a sock afterlife behind the drum remain unconfirmed.',
]
export const dryerHeadline = () => pick(DRYER_HEADLINES)
