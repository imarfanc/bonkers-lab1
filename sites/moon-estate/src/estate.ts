// Moon Estate: listings, the Moon itself, floor plans and cheese-based finance.
// Pure TypeScript with no imports, so it can be checked headless with node.

export type Oxygen = 'included' | 'partial' | 'byo'
export type EarthView = 'full' | 'partial' | 'none'
export type HouseStyle = 'dome' | 'tower' | 'cube' | 'pit' | 'cabin' | 'tube'
export type Side = 'near' | 'far'

export interface Listing {
  id: string
  name: string
  area: string
  side: Side
  x: number
  y: number
  price: number // in standard wheels (20 kg cheddar equivalent)
  bedrooms: number
  depth: number // metres below the crater rim
  oxygen: Oxygen
  earthView: EarthView
  sqm: number
  style: HouseStyle
  built: number
  status?: string
  features: string[]
  blurb: string
  agentNote: string
  neighbourhood: [string, string][]
}

export const OXYGEN_LABEL: Record<Oxygen, string> = {
  included: 'Oxygen included',
  partial: 'Oxygen weekends only',
  byo: 'Bring your own oxygen',
}

export const VIEW_LABEL: Record<EarthView, string> = {
  full: 'Full Earth view',
  partial: 'Earth at an angle',
  none: 'No Earth (far side)',
}

export const LISTINGS: Listing[] = [
  {
    id: 'tranquil-dome', name: 'The Tranquil Dome', area: 'Mare Opulentum', side: 'near', x: 205, y: 205,
    price: 4200, bedrooms: 3, depth: 40, oxygen: 'included', earthView: 'full', sqm: 310, style: 'dome', built: 2061,
    status: 'New to market',
    features: ['Triple-glazed geodesic dome', 'Earthrise breakfast nook', 'Heated regolith floors', 'Wine cellar (wine sold separately, and on Earth)'],
    blurb: 'A serene family dome on the smoothest sea on the Moon. The sea contains no water, which keeps the insurance pleasingly low.',
    agentNote: 'Viewings are booked solid by people who just want to sit in the nook and look at Earth.',
    neighbourhood: [['Nearest school', '384,400 km'], ['Noise', 'None (vacuum)'], ['Neighbours', 'One tasteful boulder'], ['Broadband', 'Very fast, 1.3 second delay']],
  },
  {
    id: 'rim-house', name: 'Rim House No. 9', area: 'Crater Velvet', side: 'near', x: 312, y: 128,
    price: 6900, bedrooms: 4, depth: 0, oxygen: 'included', earthView: 'full', sqm: 420, style: 'tower', built: 2058,
    status: 'Price reduced by 3 wheels',
    features: ['Cantilevered over the crater edge', 'Infinity pool (of dust)', 'Panoramic glazing on all 9 sides', 'Guest wing with its own airlock'],
    blurb: 'Perched on the very lip of Crater Velvet, with a 2-kilometre drop that the previous owners described as "a talking point".',
    agentNote: 'Do not drop anything off the balcony. It will take an awkwardly long time to land.',
    neighbourhood: [['Drop to crater floor', '2,100 m'], ['Sunsets', 'Fortnightly'], ['Wildlife', 'Absolutely none'], ['Walk score', '6 (bouncing counts)']],
  },
  {
    id: 'pit-penthouse', name: 'The Penthouse at the Bottom of the Pit', area: 'Crater Penthouse', side: 'near', x: 150, y: 312,
    price: 3100, bedrooms: 2, depth: 3800, oxygen: 'partial', earthView: 'partial', sqm: 260, style: 'pit', built: 2063,
    features: ['Technically the top floor of a hole', 'Private lift (one way, ask about the other way)', 'Permanent shade', 'Echo-free acoustics'],
    blurb: 'An inverted penthouse 3.8 km down. You are above nobody, and nobody is above you except everyone.',
    agentNote: 'The lift goes down beautifully. We are in talks about up.',
    neighbourhood: [['Daylight', 'Rumoured'], ['Temperature', 'Bracing (−170 °C)'], ['Commute up', 'Ongoing'], ['Privacy', 'Exceptional']],
  },
  {
    id: 'gouda-loft', name: 'Gouda Rille Lava-Tube Loft', area: 'The Gouda Rille', side: 'near', x: 268, y: 300,
    price: 2400, bedrooms: 1, depth: 90, oxygen: 'included', earthView: 'partial', sqm: 180, style: 'tube', built: 2049,
    status: 'Under offer from a satellite',
    features: ['Exposed basalt walls', 'Industrial-chic lava tube', 'Open-plan everything (it is one tube)', 'Original 2049 airlock, sympathetically restored'],
    blurb: 'A genuine volcanic loft, 3 billion years in the making. The lava has been gone for ages; the agents have checked twice.',
    agentNote: 'Ideal for creatives, hermits, and creative hermits.',
    neighbourhood: [['Nearest café', 'Planned for 2090'], ['Lava activity', 'Retired'], ['Ceiling height', 'Generous, curved'], ['Parking', 'One rover, nose first']],
  },
  {
    id: 'mons-tower', name: 'Mons Exclusiva Tower', area: 'Mons Exclusiva', side: 'near', x: 330, y: 240,
    price: 12800, bedrooms: 6, depth: 0, oxygen: 'included', earthView: 'full', sqm: 980, style: 'tower', built: 2066,
    status: 'Trophy home',
    features: ['Summit of the most expensive mountain', 'Six bedrooms, seven airlocks', 'Helipad (useless, no air)', 'Staff quarters for one robot'],
    blurb: 'The highest address on the Moon and the lowest number of visitors. For the buyer who has everything and wants it further away.',
    agentNote: 'The helipad was the previous owner\'s idea. We have stopped asking.',
    neighbourhood: [['Altitude', '5,400 m'], ['View', 'Everything, twice'], ['Elevator', 'Yes, and it goes up'], ['Gossip', 'Delayed by 1.3 s']],
  },
  {
    id: 'bootprint', name: 'Historic Bootprint Cottage', area: 'Sinus Hush', side: 'near', x: 120, y: 190,
    price: 1650, bedrooms: 2, depth: 15, oxygen: 'byo', earthView: 'full', sqm: 140, style: 'cabin', built: 2031,
    status: 'Listed building',
    features: ['Protected original bootprints in the garden', 'Period features from the 2030s', 'Charming porthole windows', 'Garden (grey)'],
    blurb: 'One of the oldest cottages on the Moon, set around a garden of carefully preserved footprints. Please wipe your feet on the way out, not in.',
    agentNote: 'The bootprints are listed. Stepping on them requires planning permission.',
    neighbourhood: [['Heritage rating', 'Grade I (grey)'], ['Garden', 'No weeding, ever'], ['Tourists', 'Occasionally, slowly'], ['Oxygen', 'Bring a flask']],
  },
  {
    id: 'far-hermitage', name: 'Far Side Hermitage', area: 'Lacus Quietus', side: 'far', x: 655, y: 205,
    price: 5400, bedrooms: 1, depth: 210, oxygen: 'included', earthView: 'none', sqm: 120, style: 'cube', built: 2064,
    status: 'Off-grid',
    features: ['Radio silence guaranteed', 'No Earth in the sky, ever', 'Meditation cube', 'Mail delivered quarterly by trebuchet'],
    blurb: 'On the far side of the far side. Nobody can call you, email you or wave at you. Perfect for introverts and the recently famous.',
    agentNote: 'Some say it\'s the dark side. It is not; it gets as much sun as anywhere. It is just very private about it.',
    neighbourhood: [['Phone signal', 'Spiritually none'], ['Nearest human', 'Unknown, hopefully far'], ['Lake', 'Lacus Quietus (no water)'], ['Stars', 'Unreasonably many']],
  },
  {
    id: 'regolith-ranch', name: 'The Regolith Ranch', area: 'Oceanus Gated Community', side: 'far', x: 600, y: 300,
    price: 7700, bedrooms: 5, depth: 60, oxygen: 'byo', earthView: 'none', sqm: 640, style: 'cabin', built: 2055,
    features: ['900 hectares of premium dust', 'Stables (for rovers)', 'Wraparound porch, sealed', 'Gated (the gate is mostly symbolic)'],
    blurb: 'A sprawling dust ranch for buyers who want land and nothing on it. Grazing rights included, should you find anything to graze.',
    agentNote: 'The gate does keep out the riff-raff. There is no riff-raff. The gate is very proud of this.',
    neighbourhood: [['Land', '900 ha of grey'], ['Livestock', 'Theoretical'], ['Fencing', 'Optional (no one is coming)'], ['Earth', 'Behind you, permanently']],
  },
  {
    id: 'pied-a-terre', name: 'Pied-à-Lune Studio', area: 'Palus Pied-à-Terre', side: 'far', x: 715, y: 330,
    price: 980, bedrooms: 0, depth: 330, oxygen: 'partial', earthView: 'none', sqm: 38, style: 'cube', built: 2068,
    status: 'Starter home',
    features: ['Studio means one room and one crater', 'Murphy bed (folds into the floor)', 'Kitchenette with cheese shelf', 'Walking distance to more dust'],
    blurb: 'A bijou first step on the lunar property ladder. Compact, well-sealed and only slightly in a hole.',
    agentNote: 'At under a thousand wheels, it is the cheapest way to say "my place on the Moon" at parties.',
    neighbourhood: [['Size', 'Snug'], ['Ceiling', 'Mind your head (you will float)'], ['Neighbours', 'Two studios, both identical'], ['Vibe', 'Up-and-coming crater']],
  },
  {
    id: 'earthrise-cabin', name: 'Earthrise Ridge Cabin', area: 'Vallis Cul-de-Sac', side: 'far', x: 560, y: 175,
    price: 3600, bedrooms: 3, depth: 120, oxygen: 'included', earthView: 'partial', sqm: 230, style: 'dome', built: 2060,
    features: ['On the border, Earth peeks over the hill', 'Cul-de-sac location (one way in, no way out)', 'Reading dome', 'Telescope with sense of humour'],
    blurb: 'Right on the edge of the far side, where Earth bobs up over the ridge now and then like a nosy neighbour.',
    agentNote: 'Earth visible on wobbly days. The Moon wobbles a bit. We consider this a feature.',
    neighbourhood: [['Earth sightings', 'On libration days'], ['Traffic', 'A rover in 2066'], ['Schools', 'Home-schooling (by necessity)'], ['Quiet', 'Ominously so']],
  },
]

// ---------- Seeded random ----------

export function rng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

// ---------- The Moon ----------

export interface Crater {
  x: number
  y: number
  r: number
  shade: number // 0..1, how dark the floor is
}

export interface Disc {
  side: Side
  cx: number
  cy: number
  r: number
}

export const DISCS: Disc[] = [
  { side: 'near', cx: 230, cy: 230, r: 190 },
  { side: 'far', cx: 640, cy: 250, r: 160 },
]

/** Craters scattered inside a disc, avoiding the very edge. Big ones first so small ones sit on top. */
export function craters(disc: Disc, count: number, seed: number): Crater[] {
  const rand = rng(seed)
  const out: Crater[] = []
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const d = Math.sqrt(rand()) * (disc.r - 14)
    const big = rand() < 0.12
    const r = big ? 18 + rand() * 22 : 3 + Math.pow(rand(), 2) * 12
    if (d + r > disc.r - 4) continue
    out.push({ x: disc.cx + Math.cos(a) * d, y: disc.cy + Math.sin(a) * d, r, shade: 0.25 + rand() * 0.5 })
  }
  return out.sort((p, q) => q.r - p.r)
}

/** A smooth, blobby closed path (for the dark "seas" on the near side). */
export function blob(cx: number, cy: number, radius: number, seed: number, points = 9): string {
  const rand = rng(seed)
  const pts: [number, number][] = []
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2
    const r = radius * (0.65 + rand() * 0.5)
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8])
  }
  const mid = (p: [number, number], q: [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const start = mid(pts[points - 1], pts[0])
  let d = `M${start[0].toFixed(1)},${start[1].toFixed(1)}`
  for (let i = 0; i < points; i++) {
    const p = pts[i]
    const m = mid(p, pts[(i + 1) % points])
    d += ` Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)}`
  }
  return d + ' Z'
}

// ---------- Floor plans ----------

export interface Room {
  x: number
  y: number
  w: number
  h: number
  name: string
}

const ROOM_NAMES = [
  'Airlock', 'Cheese cellar', 'Zero-G gym', 'Earth-viewing lounge', 'Suit closet', 'Dust mudroom',
  'Oxygen pantry', 'Crater-view study', 'Hydroponic nook', 'Moonwalk-in wardrobe', 'Telescope den',
  'Low-gravity library', 'Panic room (calm)', 'Rover garage', 'Second airlock', 'Hammock bay',
]

/**
 * Splits the plot into rooms, always with an airlock and a bedroom per bedroom,
 * then fills the rest from the room pool. Deterministic per listing.
 */
export function floorPlan(listing: Listing, width = 400, height = 260): Room[] {
  const rand = rng(hash(listing.id))
  const roomCount = Math.max(listing.bedrooms + 3, Math.min(11, Math.max(4, Math.round(listing.sqm / 70) + 2)))
  let boxes: Omit<Room, 'name'>[] = [{ x: 0, y: 0, w: width, h: height }]
  while (boxes.length < roomCount) {
    boxes.sort((a, b) => b.w * b.h - a.w * a.h)
    const box = boxes.shift()!
    const vertical = box.w / box.h > 1.2 ? true : box.h / box.w > 1.2 ? false : rand() < 0.5
    const t = 0.35 + rand() * 0.3
    if (vertical) {
      const w1 = Math.round(box.w * t)
      boxes.push({ x: box.x, y: box.y, w: w1, h: box.h }, { x: box.x + w1, y: box.y, w: box.w - w1, h: box.h })
    } else {
      const h1 = Math.round(box.h * t)
      boxes.push({ x: box.x, y: box.y, w: box.w, h: h1 }, { x: box.x, y: box.y + h1, w: box.w, h: box.h - h1 })
    }
  }
  boxes = boxes.sort((a, b) => a.y - b.y || a.x - b.x)
  const names: string[] = ['Airlock']
  if (listing.bedrooms === 0) names.push('Bed-sitting-crater')
  for (let i = 0; i < listing.bedrooms; i++) names.push(i === 0 ? 'Principal bedroom' : `Bedroom ${i + 1}`)
  names.push('Kitchen & cheese bar')
  const pool = ROOM_NAMES.filter((n) => n !== 'Airlock')
  while (names.length < boxes.length) {
    const pick = pool.splice(Math.floor(rand() * pool.length), 1)[0]
    names.push(pick ?? 'Storage')
  }
  return boxes.map((b, i) => ({ ...b, name: names[i] ?? 'Cupboard' }))
}

// ---------- Cheese finance ----------

export interface Cheese {
  id: string
  name: string
  kg: number
  note: string
}

export const CHEESES: Cheese[] = [
  { id: 'cheddar', name: 'Cheddar', kg: 20, note: 'The lunar reserve cheese. Every price is quoted in standard 20 kg cheddar wheels.' },
  { id: 'gouda', name: 'Gouda', kg: 12, note: 'Popular with first-time buyers. Waxed for vacuum stability.' },
  { id: 'parmesan', name: 'Parmesan', kg: 38, note: 'Heavy, hard and accepted everywhere. The banker\'s favourite.' },
  { id: 'brie', name: 'Brie', kg: 1, note: 'Very small wheels. Expect a lot of them. Do not let them get warm.' },
]

export const LUNAR_MONTHS_PER_YEAR = 12.37

export interface Mortgage {
  loan: number
  payment: number // standard wheels per lunar month
  payments: number
  total: number
  interest: number
  yearly: { year: number; principal: number; interest: number }[]
}

/** Standard repayment mortgage, paid once per lunar month. Rates are per Earth year. */
export function mortgage(price: number, depositPct: number, ratePct: number, years: number): Mortgage {
  const loan = Math.max(0, price * (1 - depositPct / 100))
  const n = Math.max(1, Math.round(years * LUNAR_MONTHS_PER_YEAR))
  const r = ratePct / 100 / LUNAR_MONTHS_PER_YEAR
  const payment = loan === 0 ? 0 : r === 0 ? loan / n : (loan * r) / (1 - Math.pow(1 + r, -n))
  const yearly: Mortgage['yearly'] = []
  let balance = loan
  for (let k = 1; k <= n; k++) {
    const interest = balance * r
    const principal = Math.min(balance, payment - interest)
    balance -= principal
    const year = Math.ceil(k / LUNAR_MONTHS_PER_YEAR)
    const row = yearly[year - 1] ?? (yearly[year - 1] = { year, principal: 0, interest: 0 })
    row.principal += principal
    row.interest += interest
  }
  const total = payment * n
  return { loan, payment, payments: n, total, interest: total - loan, yearly }
}

/** Converts standard (20 kg cheddar) wheels into wheels of another cheese. */
export function inCheese(standardWheels: number, cheese: Cheese): number {
  return (standardWheels * 20) / cheese.kg
}

export function fmt(n: number, digits = 0): string {
  return n.toLocaleString('en-GB', { maximumFractionDigits: digits, minimumFractionDigits: digits })
}

// ---------- Viewing booking ----------

export const PHASES = [
  { id: 'new', icon: '🌑', name: 'New Moon', note: 'Viewings by torchlight. Very romantic, slightly dangerous.' },
  { id: 'waxing', icon: '🌒', name: 'Waxing Crescent', note: 'The left bit of the house will be lit.' },
  { id: 'first', icon: '🌓', name: 'First Quarter', note: 'Half the house, fully lit. The other half, imagined.' },
  { id: 'gibbous', icon: '🌔', name: 'Waxing Gibbous', note: 'Nearly everything visible. Bring sunglasses.' },
  { id: 'full', icon: '🌕', name: 'Full Moon', note: 'Peak viewing. Surcharge of one small Brie.' },
  { id: 'waning', icon: '🌘', name: 'Waning Crescent', note: 'Moody, cinematic, mostly shadow.' },
]

export const TRANSPORT = [
  { id: 'catapult', name: 'Economy Catapult', time: '3 days, briskly', cost: 2, note: 'Includes a helmet and a brief, sincere apology.' },
  { id: 'rocket', name: 'Business Rocket', time: '3 days, with snacks', cost: 40, note: 'Flat-bed seats. The bed is the floor.' },
  { id: 'elevator', name: 'First Class Space Elevator', time: 'Arrives 2097 (eventually)', cost: 300, note: 'Leaves daily. Arrives eventually. Champagne throughout.' },
]

export function bookingRef(name: string, listingId: string, phase: string): string {
  const h = hash(`${name}|${listingId}|${phase}`).toString(36).toUpperCase()
  return `LUNA-${h.slice(0, 4)}-${h.slice(4, 7).padEnd(3, 'X')}`
}
