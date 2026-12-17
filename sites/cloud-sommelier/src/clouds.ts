// Cloud genetics, shapes and tasting notes. No DOM here, so it can be tested with node.

export type Weather = 'fair' | 'breezy' | 'overcast' | 'drizzle'

/** Every cloud is described by a handful of numbers between 0 and 1. */
export interface Genes {
  seed: number
  density: number
  altitude: number
  wispiness: number
  size: number
  lumpiness: number
  flatness: number
}

export type PuffKind = 'base' | 'core' | 'cap' | 'wisp'

export interface Puff {
  x: number
  y: number
  r: number
  /** Opacity at the centre. */
  a: number
  /** Horizontal stretch. */
  sx: number
  rot: number
  /** 0 = in the shadowed underside, 1 = in full light on top. */
  tone: number
  kind: PuffKind
}

/** Puffs in local units: x centred on 0, the cloud's flat base at y = 0, up is negative. */
export interface Shape {
  puffs: Puff[]
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Smooth 1D value noise. */
export function valueNoise(seed: number): (x: number) => number {
  const r = rng(seed)
  const table = Array.from({ length: 256 }, () => r())
  return (x: number) => {
    const i = Math.floor(x)
    const f = x - i
    const a = table[i & 255]
    const b = table[(i + 1) & 255]
    const u = f * f * (3 - 2 * f)
    return a + (b - a) * u
  }
}

const fbm = (n: (x: number) => number, x: number) => n(x) * 0.6 + n(x * 2.13 + 31.7) * 0.28 + n(x * 4.71 + 71.3) * 0.12

export function makeGenes(seed: number, weather: Weather): Genes {
  const r = rng(seed)
  const altitude = r()
  let wispiness = clamp(altitude * 0.75 + r() * 0.45 - 0.2)
  let density = clamp(1 - wispiness * 0.75 + (r() - 0.5) * 0.45)
  let size = clamp(r() * 0.8 + (1 - altitude) * 0.3)
  const lumpiness = r()
  let flatness = clamp(r() * 0.6 + 0.15)
  if (weather === 'overcast' || weather === 'drizzle') {
    density = clamp(density * 0.4 + (weather === 'drizzle' ? 0.6 : 0.5))
    flatness = clamp(flatness + 0.35)
    wispiness *= 0.45
    size = clamp(size * 0.5 + 0.45)
  } else if (weather === 'breezy') {
    wispiness = clamp(wispiness + 0.3)
    density = clamp(density - 0.1)
  }
  return { seed, density, altitude, wispiness, size, lumpiness, flatness }
}

export function buildShape(g: Genes): Shape {
  const r = rng((g.seed ^ 0x5bd1e995) >>> 0)
  const n = valueNoise(g.seed + 101)
  const W = 150 + g.size * 280
  const H = W * (0.2 + (1 - g.flatness) * 0.34) * (1 - g.wispiness * 0.55)
  const puffs: Puff[] = []
  const freq = 1.4 + g.lumpiness * 4
  const profile = (u: number) => {
    const xn = u * 2 - 1
    const dome = Math.pow(Math.max(0, 1 - xn * xn), 0.65 + g.flatness * 0.5)
    return H * dome * (0.5 + 0.5 * fbm(n, u * freq + 3))
  }
  const body = 1 - g.wispiness * 0.7
  const coreA = 0.32 + g.density * 0.6
  const coreCount = Math.max(3, Math.round((9 + g.lumpiness * 14 + g.size * 9) * body))

  // The flat base: wide, squashed, in shadow.
  const baseCount = Math.max(2, Math.round(coreCount * (0.45 + g.flatness * 0.55)))
  for (let i = 0; i < baseCount; i++) {
    const u = 0.08 + 0.84 * ((i + r()) / baseCount)
    const rad = W * (0.06 + r() * 0.04) * (0.8 + g.size * 0.3)
    puffs.push({ x: (u * 2 - 1) * W * 0.5, y: -rad * (0.55 + (1 - g.flatness) * 0.3), r: rad, a: coreA * 0.9, sx: 1.25 + g.flatness * 0.8, rot: 0, tone: 0.05 + r() * 0.12, kind: 'base' })
  }
  // The body: puffs whose tops follow a noisy dome.
  for (let i = 0; i < coreCount; i++) {
    const u = 0.04 + 0.92 * ((i + r() * 0.9) / coreCount)
    const top = Math.max(profile(u), H * 0.2)
    const rad = clamp(top * (0.48 + r() * 0.2), W * 0.045, W * 0.32)
    puffs.push({ x: (u * 2 - 1) * W * 0.5 + (r() - 0.5) * rad * 0.4, y: -(top - rad), r: rad, a: coreA, sx: 1 + r() * 0.25, rot: 0, tone: clamp(0.25 + (top / H) * 0.6), kind: 'core' })
  }
  // Cauliflower caps along the top edge.
  const capCount = Math.round((3 + g.lumpiness * 12) * (1 - g.wispiness * 0.8) * (0.6 + g.size * 0.6))
  for (let i = 0; i < capCount; i++) {
    const u = 0.15 + 0.7 * r()
    const rad = W * (0.03 + r() * 0.045)
    puffs.push({ x: (u * 2 - 1) * W * 0.5, y: -profile(u) + rad * 0.55, r: rad, a: coreA * 0.85, sx: 1, rot: 0, tone: 0.92 + r() * 0.08, kind: 'cap' })
  }
  // Wisps: long, faint brush strokes.
  const wispCount = Math.round(1 + g.wispiness * 24)
  for (let i = 0; i < wispCount; i++) {
    const u = r()
    const rad = 8 + r() * 20 + g.size * 10
    puffs.push({
      x: (u * 2 - 1) * W * 0.62,
      y: -H * (0.25 + r() * 0.95) - g.wispiness * 24 * r(),
      r: rad,
      a: 0.1 + 0.22 * g.wispiness + 0.08 * (1 - g.density),
      sx: 2.4 + r() * 3.6 * (0.5 + g.wispiness),
      rot: (r() - 0.5) * 0.35,
      tone: 0.75 + r() * 0.25,
      kind: 'wisp',
    })
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const p of puffs) {
    const ex = p.r * p.sx
    const ey = p.r + ex * Math.abs(Math.sin(p.rot))
    minX = Math.min(minX, p.x - ex)
    maxX = Math.max(maxX, p.x + ex)
    minY = Math.min(minY, p.y - ey)
    maxY = Math.max(maxY, p.y + ey + p.r * 0.3)
  }
  return { puffs, minX, minY, maxX, maxY }
}

/** Is a local point inside the cloud? Used for clicking. */
export function hitShape(shape: Shape, lx: number, ly: number): boolean {
  if (lx < shape.minX || lx > shape.maxX || ly < shape.minY || ly > shape.maxY) return false
  for (const p of shape.puffs) {
    if (p.kind === 'wisp') {
      const dx = (lx - p.x) / (p.r * p.sx)
      const dy = (ly - p.y) / p.r
      if (dx * dx + dy * dy < 0.8) return true
    } else {
      const dx = (lx - p.x) / p.sx
      const dy = ly - p.y
      if (dx * dx + dy * dy < p.r * p.r * 0.8) return true
    }
  }
  return false
}

// ---------------------------------------------------------------------------
// The sommelier

export interface Family {
  family: string
  latin: string
  quip: string
}

export function classify(g: Genes): Family {
  if (g.wispiness > 0.68) return { family: 'Cirrus', latin: 'Cirrus fibratus', quip: 'The bedhead of the upper atmosphere.' }
  if (g.density > 0.8 && g.size > 0.7 && g.flatness < 0.45) return { family: 'Cumulonimbus', latin: 'Cumulonimbus capillatus', quip: 'Full-bodied, stormy, will absolutely ruin a barbecue.' }
  if (g.flatness > 0.8 && g.density > 0.7) return { family: 'Stratus', latin: 'Stratus nebulosus', quip: 'Grey, even, emotionally unavailable.' }
  if (g.altitude > 0.58) return { family: 'Altocumulus', latin: 'Altocumulus floccus', quip: 'A flock of sheep that agreed to stay in formation.' }
  if (g.flatness > 0.62) return { family: 'Stratocumulus', latin: 'Stratocumulus stratiformis', quip: 'A duvet, unmade.' }
  if (g.size < 0.3) return { family: 'Cumulus', latin: 'Cumulus humilis', quip: 'Small and modest. Would apologise for raining.' }
  if (g.size > 0.72) return { family: 'Cumulus', latin: 'Cumulus congestus', quip: 'A cumulus with ambitions.' }
  return { family: 'Cumulus', latin: 'Cumulus mediocris', quip: 'The house cloud. Reliable. Fluffy. Fine.' }
}

export interface Notes {
  name: string
  translation: string
  family: Family
  vintage: number
  vintageAside: string
  region: string
  nose: string
  palate: string
  finish: string
  structure: string
  pairing: string
  serve: string
  verdict: string
  reflection: string | null
  points: number
  drizzleRisk: number
  metres: number
}

export const PRETENSION = ['Honest', 'Polite', 'Sommelier', 'Insufferable', 'Has a podcast'] as const

const pick = <T,>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length) % list.length]

const PREFIXES = ['Château', 'Domaine', 'Clos', 'Cuvée', 'Maison', 'Réserve'] as const
const NAMES: Record<string, [string, string][]> = {
  Cirrus: [['des Cheveux Fous', 'of the Mad Hair'], ['du Pinceau', 'of the Paintbrush'], ['Plume Égarée', 'Lost Feather'], ['du Grand Coiffeur', 'of the Great Hairdresser']],
  Cumulus: [['Moelleux', 'Squishy'], ['du Mouton Perdu', 'of the Lost Sheep'], ['de la Guimauve', 'of the Marshmallow'], ['Grand Duvet', 'Big Duvet'], ['du Coussin Volant', 'of the Flying Cushion']],
  Cumulonimbus: [['Tonnerre', 'Thunder'], ['de la Grosse Colère', 'of the Big Tantrum'], ['du Barbecue Annulé', 'of the Cancelled Barbecue']],
  Altocumulus: [['des Moutons Alignés', 'of the Sheep in a Row'], ['Haute-Laine', 'High Wool'], ['du Troupeau Sage', 'of the Well-Behaved Flock']],
  Stratus: [['Gris Profond', 'Deep Grey'], ['du Lundi Matin', 'of Monday Morning'], ['du Couvercle', 'of the Lid']],
  Stratocumulus: [['de l\u2019Édredon', 'of the Eiderdown'], ['du Lit Défait', 'of the Unmade Bed'], ['Couette Froissée', 'Crumpled Quilt']],
}
const SUFFIXES = ['', '', '', ' Grand Cru Vaporeux', ' Vieilles Nuées', ' (Second Puff)', ' Brut Nature'] as const

const REGIONS_LOW = ['Côtes du Crachin, the drizzle coast', 'Lower Fogshire', 'Vallée de la Bruine', 'The Damp Lowlands, north-facing hill'] as const
const REGIONS_MID = ['Haute-Moutonne', 'The Middle Troposphere, east-facing slope', 'Plateau du Duvet', 'The Updraft Terraces'] as const
const REGIONS_HIGH = ['Upper Stratosphère, Grand Cru', 'Cirrus Heights (Appellation d\u2019Origine Cloudée)', 'The Jet Stream Estates', 'Haut-Courant, very premier'] as const

const NOSE_WISPY = [
  'A fleeting nose of ozone, kite string and an apology never sent.',
  'Aromas of freshly ironed linen, mountain air and somebody else\u2019s holiday.',
  'Barely there: chalk, cold mint and the ghost of a sneeze.',
] as const
const NOSE_DENSE = [
  'A brooding nose of wet wool, thunder and an attic nobody has opened since 1974.',
  'Plush notes of marshmallow, cold porridge and impending drizzle.',
  'Deep, damp and confident. Puddle, umbrella fabric and the bus you just missed.',
] as const
const NOSE_MID = [
  'Bright notes of cotton wool, lemon peel and an open window.',
  'Fresh laundry on the line, a hint of meringue, a whisper of lawnmower.',
  'Sun-warmed pillowcase with a little sea salt and a lot of optimism.',
] as const

const PAIRINGS_DRY = ['a kite with commitment issues', 'a hammock and no plans', 'lying on a hill pointing at shapes', 'toast, eaten outside, defiantly', 'a picnic you will actually go to'] as const
const PAIRINGS_WET = ['hot tea and a window seat', 'an umbrella you will leave on the bus', 'a picnic you will cancel', 'a long weekend that is somehow raining', 'soup, and the decision not to go out'] as const

const SERVES = [
  'Decant for thirty seconds, or until it changes shape.',
  'Serve at about 4 °C, which it already is.',
  'Best enjoyed lying down, ideally on grass.',
  'Drink now. In four minutes it will be a different cloud.',
  'Do not chill. It is already a cloud.',
] as const

const REFLECTIONS = [
  'This cloud reminds me of a summer in my youth, when I, too, was mostly water.',
  'I tasted a cloud like this once in a dream. I have been chasing it ever since, on my podcast, for 212 episodes.',
  'To taste a cloud is to taste the sky\u2019s opinion of the ground. This one is mildly disappointed in all of us.',
  'My mentor, a very old fog, would have called this cloud \u201cfine\u201d. He was wrong about many things. Not this.',
  'I will not be taking questions.',
] as const

const ADVERBS = ['unapologetically', 'quietly', 'almost defiantly', 'with enormous self-belief', 'tenderly'] as const

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

export function tasting(g: Genes, pretension: number): Notes {
  const lvl = Math.round(clamp(pretension, 1, 5))
  const r = rng((g.seed * 31 + 7) >>> 0)
  const fam = classify(g)
  const [fr, en] = pick(r, NAMES[fam.family])
  const prefix = pick(r, PREFIXES)
  const suffix = pick(r, SUFFIXES)
  const vintage = 1958 + Math.floor(r() * 68)
  const minutes = 2 + Math.floor(r() * 40)
  const vintageAside = pick(r, [
    `It formed about ${minutes} minutes ago, but it carries itself like a ${vintage}.`,
    `Labelled ${vintage}. Gaston suspects the label is lying.`,
    `A ${vintage}, the year of the great fog. Or of a medium fog.`,
    `${vintage}: a famously soft year for clouds, and for bread.`,
  ])
  const region = pick(r, g.altitude > 0.62 ? REGIONS_HIGH : g.altitude > 0.3 ? REGIONS_MID : REGIONS_LOW)
  const metres = Math.round((500 + g.altitude * 8500) / 50) * 50

  let nose: string = g.wispiness > 0.6 ? pick(r, NOSE_WISPY) : g.density > 0.7 ? pick(r, NOSE_DENSE) : pick(r, NOSE_MID)
  const body = g.density < 0.35 ? 'Light-bodied, almost entirely theoretical.' : g.density < 0.65 ? 'Medium-bodied, soft and agreeable: the cardigan of clouds.' : 'Full-bodied and chewy, with tannins you could stand on (please do not stand on it).'
  const texture = g.lumpiness > 0.66 ? 'A lumpy mid-palate, like a duvet stuffed in a hurry.' : g.lumpiness > 0.33 ? 'Pleasantly pillowy, with a gentle bounce.' : 'Smooth as a shrug.'
  let palate = `${body} ${texture}`
  const len = g.altitude > 0.6 ? 'long, lofty' : g.altitude > 0.3 ? 'medium' : 'short, ground-hugging'
  let finish = `A ${len} finish of about ${metres.toLocaleString('en-US')} metres.${g.flatness > 0.6 ? ' Flat on the bottom, as all serious clouds are.' : ' It tapers off like a sentence that never quite…'}`
  const shade = Math.round(2 + g.size * 40)
  let structure = g.size < 0.2 ? 'Petite. Shades one (1) cat.' : `Generous. Casts enough shade for a picnic of ${shade}.`
  const wet = g.density > 0.62
  const pairs: readonly string[] = wet ? PAIRINGS_WET : PAIRINGS_DRY
  const p1 = pick(r, pairs)
  let p2 = pick(r, pairs)
  if (p2 === p1) p2 = pairs[(pairs.indexOf(p1) + 1) % pairs.length]
  let pairing = `Pairs with ${p1}, or ${p2}.`
  const serve = pick(r, SERVES)

  const balance = 1 - Math.abs(g.density - 0.6) - Math.abs(g.lumpiness - 0.5) * 0.5
  let points = Math.round(clamp(76 + balance * 16 + r() * 8 + (fam.family === 'Cumulonimbus' ? 4 : 0), 72, 99))
  if (r() > 0.985) points = 100
  let verdict =
    points === 100
      ? 'A perfect cloud. Gaston is weeping into a napkin. Do not look at him.'
      : points >= 95
        ? 'Exceptional. Gaston has removed his monocle out of respect.'
        : points >= 90
          ? 'Superb. A cloud for anniversaries and for apologising.'
          : points >= 85
            ? 'Very good. Would gaze at again.'
            : 'Perfectly drinkable. A cloud for weekdays.'
  const drizzleRisk = Math.round(clamp(g.density * 0.75 + g.flatness * 0.25 - g.altitude * 0.35) * 100)

  let name = `${prefix} ${fr}${suffix}`
  let translation = `roughly: \u201c${prefix === 'Cuvée' || prefix === 'Réserve' ? 'Blend' : 'Estate'} ${en}\u201d`
  let reflection: string | null = null

  if (lvl === 1) {
    name = `Cloud #${g.seed % 1000}`
    translation = 'It\u2019s just a cloud.'
    nose = 'Smells like air.'
    palate = g.density > 0.65 ? 'Thick. Might rain.' : g.density < 0.35 ? 'Thin. You can see through it.' : 'Fluffy.'
    finish = `It is about ${metres.toLocaleString('en-US')} metres up.`
    structure = g.size > 0.6 ? 'Big.' : g.size < 0.25 ? 'Small.' : 'Cloud-sized.'
    pairing = wet ? 'Bring a coat.' : 'Go outside.'
    verdict = 'It\u2019s a nice cloud.'
  } else if (lvl >= 3) {
    nose = `First impressions, ${pick(r, ADVERBS)}: ${lowerFirst(nose)}`
    palate = `${palate} There is a certain je ne sais quoi, and also a certain je sais exactement quoi.`
    if (lvl >= 4) {
      finish = `${finish} Terroir-driven. Wind-forward. Frankly, brave.`
      pairing = `${pairing.slice(0, -1)}, or a reading of your own poetry to a goose.`
      structure = `${structure} The architecture is Gothic, if Gothic were softer and did not exist.`
    }
    if (lvl === 5) reflection = pick(r, REFLECTIONS)
  }

  return { name, translation, family: fam, vintage, vintageAside, region, nose, palate, finish, structure, pairing, serve, verdict, reflection, points, drizzleRisk, metres }
}

export function ratingReaction(stars: number, points: number): string {
  if (!stars) return ''
  if (stars === 5 && points >= 90) return 'Finally, someone with a palate. Gaston nods once, slowly.'
  if (stars <= 2 && points >= 90) return `${stars === 1 ? 'One cloud' : 'Two clouds'}? For this? Gaston is going to need a moment on the balcony.`
  if (stars === 5) return 'Five clouds. Generous. You would give five clouds to fog.'
  if (stars === 1) return 'One cloud. Brutal. The cloud heard that, by the way.'
  if (stars === 4 && points < 85) return 'Four clouds for a weekday cloud. Gaston admires your optimism and pities it.'
  return 'A reasonable opinion, expressed in clouds. Gaston will allow it.'
}

export const WEATHER_NOTES: Record<Weather, string> = {
  fair: 'The house sky. Crisp, bright and generously fluffy.',
  breezy: 'Wind-forward. The clouds arrive already aerated.',
  overcast: 'A heavy grey vintage. Gaston calls it \u201cmoody\u201d. You might call it Tuesday.',
  drizzle: 'Lightly sparkling. Bring a glass and an umbrella.',
}

export function hourName(h: number): string {
  if (h < 5) return 'Night'
  if (h < 7) return 'Dawn'
  if (h < 11) return 'Morning'
  if (h < 14) return 'Noon'
  if (h < 17) return 'Afternoon'
  if (h < 19.5) return 'Golden hour'
  if (h < 21) return 'Dusk'
  return 'Night'
}

export function clockLabel(h: number): string {
  const total = Math.round(h * 60) % (24 * 60)
  const hh = Math.floor(total / 60)
  const mm = total % 60
  const suffix = hh < 12 ? 'am' : 'pm'
  const h12 = hh % 12 === 0 ? 12 : hh % 12
  return `${h12}:${String(mm).padStart(2, '0')} ${suffix}`
}
