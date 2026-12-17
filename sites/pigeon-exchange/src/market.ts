// The Pigeon Exchange market engine. Pure functions only, so it can be run
// headless with node. Every price here is in imaginary seeds.

export type Rng = () => number

export interface Instrument {
  sym: string
  name: string
  emoji: string
  blurb: string
  /** Price the market drifts back towards, in seeds. */
  base: number
  /** Per-tick volatility as a fraction of price. */
  vol: number
  unit: string
}

export const INSTRUMENTS: Instrument[] = [
  { sym: 'COO', name: 'Rock Dove Futures', emoji: '🐦', base: 42, vol: 0.011, unit: 'pigeons',
    blurb: 'One standard pigeon, delivered to a windowsill of the exchange’s choosing. Pigeon may not agree.' },
  { sym: 'CRMB', name: 'Breadcrumb Index', emoji: '🍞', base: 3.2, vol: 0.017, unit: 'crumbs',
    blurb: 'A basket of 500 crumbs weighted by crust content. Rebalanced whenever a toddler walks past.' },
  { sym: 'BAGL', name: 'Bagel Fragment Futures', emoji: '🥯', base: 18.5, vol: 0.014, unit: 'fragments',
    blurb: 'Settles in physical bagel. Contains seeds, which is a conflict of interest we are not discussing.' },
  { sym: 'PRCH', name: 'Statue Perching Rights', emoji: '🗿', base: 260, vol: 0.007, unit: 'perches',
    blurb: 'Exclusive rights to stand on the head of a bronze man nobody remembers. Excellent view. Unpopular with the man.' },
  { sym: 'CHIP', name: 'Dropped Chip Derivatives', emoji: '🍟', base: 7.7, vol: 0.02, unit: 'chips',
    blurb: 'Wildly volatile, mainly because of the gulls. Do not trade CHIP near the seaside.' },
  { sym: 'FTHR', name: 'Feather Bonds', emoji: '🪶', base: 100, vol: 0.0025, unit: 'bonds',
    blurb: 'Light, safe and gently floating. Pays a 2% coupon in fluff. Favoured by retired pigeons.' },
]

export const CANDLE_TICKS = 5
export const MAX_CANDLES = 64
export const SPARK_LEN = 80
/** A move this big within BREAKER_WINDOW ticks halts the instrument. */
export const BREAKER_MOVE = 0.16
export const BREAKER_WINDOW = 10
export const BREAKER_TICKS = 15
export const FEE = 1

export interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }

export interface Quote {
  sym: string
  price: number
  sessionOpen: number
  candles: Candle[]
  /** One price per tick, newest last. */
  spark: number[]
  haltedUntil: number
  /** Log-return still waiting to be absorbed, from news. */
  shock: number
  /** Direction of the latest tick: 1, -1 or 0. */
  dir: number
}

export interface Market { tick: number; quotes: Record<string, Quote> }

export function gauss(rng: Rng): number {
  let u = 0
  while (u === 0) u = rng()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng())
}

const round = (n: number) => Math.round(n * 10000) / 10000

function stepQuote(q: Quote, inst: Instrument, tick: number, rng: Rng): Quote {
  if (q.haltedUntil > tick) {
    return { ...q, dir: 0, spark: [...q.spark, q.price].slice(-SPARK_LEN) }
  }
  // Mean reversion pulls a wandering price home, like a pigeon to a bin.
  const pull = 0.004 * Math.log(inst.base / q.price)
  const absorbed = q.shock * 0.3
  const ret = pull + inst.vol * gauss(rng) + absorbed
  const price = Math.max(0.01, round(q.price * Math.exp(ret)))
  const vol = Math.round(40 + Math.abs(ret) * 9000 + rng() * 60)

  let candles = q.candles
  const last = candles[candles.length - 1]
  if (!last || tick - last.t >= CANDLE_TICKS) {
    candles = [...candles, { t: tick, o: q.price, h: Math.max(q.price, price), l: Math.min(q.price, price), c: price, v: vol }].slice(-MAX_CANDLES)
  } else {
    candles = [...candles.slice(0, -1), { ...last, h: Math.max(last.h, price), l: Math.min(last.l, price), c: price, v: last.v + vol }]
  }

  const spark = [...q.spark, price].slice(-SPARK_LEN)
  let haltedUntil = q.haltedUntil
  const ref = spark[spark.length - 1 - BREAKER_WINDOW]
  if (ref !== undefined && Math.abs(price / ref - 1) >= BREAKER_MOVE) haltedUntil = tick + BREAKER_TICKS

  return { ...q, price, candles, spark, haltedUntil, shock: q.shock - absorbed, dir: Math.sign(price - q.price) }
}

export function stepMarket(m: Market, rng: Rng = Math.random): Market {
  const tick = m.tick + 1
  const quotes: Record<string, Quote> = {}
  for (const inst of INSTRUMENTS) quotes[inst.sym] = stepQuote(m.quotes[inst.sym], inst, tick, rng)
  return { tick, quotes }
}

export function createMarket(rng: Rng = Math.random, warmup = CANDLE_TICKS * 48): Market {
  const quotes: Record<string, Quote> = {}
  for (const inst of INSTRUMENTS) {
    const p = round(inst.base * Math.exp(gauss(rng) * 0.05))
    quotes[inst.sym] = { sym: inst.sym, price: p, sessionOpen: p, candles: [], spark: [], haltedUntil: 0, shock: 0, dir: 0 }
  }
  let m: Market = { tick: 0, quotes }
  for (let i = 0; i < warmup; i++) m = stepMarket(m, rng)
  // Nobody gets halted during the warm-up; the session starts now.
  for (const q of Object.values(m.quotes)) {
    q.sessionOpen = q.price
    q.haltedUntil = 0
  }
  return m
}

export function addShock(m: Market, sym: string, impact: number): Market {
  const q = m.quotes[sym]
  if (!q) return m
  return { ...m, quotes: { ...m.quotes, [sym]: { ...q, shock: q.shock + impact } } }
}

export function bidAsk(price: number): { bid: number; ask: number } {
  const half = Math.max(0.005, price * 0.0015)
  return { bid: round(price - half), ask: round(price + half) }
}

export interface BookLevel { price: number; size: number; total: number }

export function orderBook(price: number, rng: Rng, levels = 8): { bids: BookLevel[]; asks: BookLevel[] } {
  const { bid, ask } = bidAsk(price)
  const step = Math.max(0.01, price * 0.0012)
  const side = (start: number, dirn: number) => {
    let total = 0
    return Array.from({ length: levels }, (_, i) => {
      const size = Math.round(20 + rng() * 180 * (1 + i * 0.35))
      total += size
      return { price: round(start + dirn * step * i), size, total }
    })
  }
  return { bids: side(bid, -1), asks: side(ask, 1) }
}

// ---------------------------------------------------------------- news

export type NewsKind = 'GOSSIP' | 'ANALYST' | 'RUMOUR' | 'OFFICIAL' | 'WEATHER'

export interface News { id: number; tick: number; kind: NewsKind; text: string; sym: string; impact: number }

interface Template { kind: NewsKind; sym: string; impact: number; text: string }

const WHO = ['A toddler', 'A man with a baguette', 'A retired schoolteacher', 'A jogger in neon', 'A tourist holding a map upside down', 'Someone’s nan', 'A busker', 'A very confident child']
const WHERE = ['the fountain', 'bench 14', 'the bandstand', 'the north gate', 'the duck pond', 'the statue', 'the café terrace', 'the bin by the swings']

const TEMPLATES: Template[] = [
  { kind: 'GOSSIP', sym: 'CRMB', impact: 0.07, text: '{who} drops an entire croissant near {where}. Crumb supply shock feared.' },
  { kind: 'GOSSIP', sym: 'CRMB', impact: -0.06, text: 'New “Please Don’t Feed The Birds” sign erected at {where}. Crumb traders weep openly.' },
  { kind: 'GOSSIP', sym: 'BAGL', impact: 0.08, text: '{who} at {where} bought a dozen bagels and is clearly not going to finish them.' },
  { kind: 'GOSSIP', sym: 'BAGL', impact: -0.05, text: 'Bakery near {where} switches to gluten-free. Bagel fragment market in disarray.' },
  { kind: 'GOSSIP', sym: 'CHIP', impact: 0.12, text: 'Chip shop opens next to {where}. Analysts call it “the greatest day of our lives”.' },
  { kind: 'GOSSIP', sym: 'CHIP', impact: -0.14, text: 'Gull sighting confirmed at {where}. CHIP holders advised to stay indoors.' },
  { kind: 'GOSSIP', sym: 'PRCH', impact: -0.06, text: 'Statue at {where} cleaned for the first time in 40 years. Perching rights lose “character”.' },
  { kind: 'GOSSIP', sym: 'PRCH', impact: 0.05, text: 'Council fails to install spikes on the statue again. Perchers celebrate with light cooing.' },
  { kind: 'GOSSIP', sym: 'COO', impact: 0.06, text: '{who} attempts to feed one pigeon and is immediately feeding forty. Demand for pigeons spikes.' },
  { kind: 'GOSSIP', sym: 'COO', impact: -0.05, text: 'Hawk seen circling {where}. Rock Dove Futures briefly become Rock Dove Pasts.' },
  { kind: 'ANALYST', sym: 'COO', impact: 0.05, text: 'Analyst Gerald (a pigeon) upgrades COO from “coo” to “STRONG COO”.' },
  { kind: 'ANALYST', sym: 'FTHR', impact: 0.015, text: 'Feather Bonds rated AAA by the Agency of Avian Assurance. Rating agency is also a pigeon.' },
  { kind: 'ANALYST', sym: 'CHIP', impact: -0.08, text: 'Quant desk warns CHIP is “basically just potato with extra steps”.' },
  { kind: 'ANALYST', sym: 'BAGL', impact: 0.04, text: 'Bagel bulls point to the hole as “room for growth”.' },
  { kind: 'WEATHER', sym: 'CRMB', impact: -0.09, text: 'Rain forecast for the whole afternoon. Crumbs expected to become paste.' },
  { kind: 'WEATHER', sym: 'COO', impact: 0.04, text: 'Sunny spell over {where}. Pigeons puff out their chests. Valuations follow.' },
  { kind: 'WEATHER', sym: 'FTHR', impact: -0.02, text: 'Gusty winds forecast. Feather Bonds float slightly further away than expected.' },
  { kind: 'OFFICIAL', sym: 'PRCH', impact: 0.07, text: 'Seed Exchange Commission approves a second statue. Nobody knows who it’s of either.' },
  { kind: 'OFFICIAL', sym: 'FTHR', impact: 0.01, text: 'Central Birdbath holds interest rates at one splash.' },
  { kind: 'RUMOUR', sym: 'COO', impact: 0.1, text: 'Unconfirmed: a picnic is being planned. Sources say “egg sandwiches”.' },
  { kind: 'RUMOUR', sym: 'CHIP', impact: 0.1, text: 'Whispers of a school trip arriving at {where} at noon. With packed lunches.' },
  { kind: 'RUMOUR', sym: 'CRMB', impact: 0.1, text: '{who} spotted carrying a paper bag. Contents unknown. Market holds its breath.' },
]

export function makeNews(id: number, tick: number, rng: Rng = Math.random): News {
  const t = TEMPLATES[Math.floor(rng() * TEMPLATES.length)]
  const who = WHO[Math.floor(rng() * WHO.length)]
  const where = WHERE[Math.floor(rng() * WHERE.length)]
  const text = t.text.replace('{who}', who).replace('{where}', where)
  // Rumours are coin flips dressed up as facts.
  const sign = t.kind === 'RUMOUR' && rng() < 0.45 ? -1 : 1
  const impact = t.impact * sign * (0.7 + rng() * 0.6)
  return { id, tick, kind: t.kind, text, sym: t.sym, impact }
}

// ---------------------------------------------------------------- portfolio

export interface Position { qty: number; avg: number }
export interface Portfolio { cash: number; positions: Record<string, Position>; realized: number; fees: number }

export const START_CASH = 10000

export const newPortfolio = (): Portfolio => ({ cash: START_CASH, positions: {}, realized: 0, fees: 0 })

/** Returns the new portfolio, or a string saying why the trade was refused. */
export function buy(p: Portfolio, sym: string, qty: number, price: number): Portfolio | string {
  if (!Number.isInteger(qty) || qty <= 0) return 'Quantity must be a whole number of things. You cannot buy half a pigeon.'
  const cost = qty * price + FEE
  if (cost > p.cash + 1e-9) return `Not enough seeds. You need 🌻${cost.toFixed(2)} and you have 🌻${p.cash.toFixed(2)}.`
  const pos = p.positions[sym] ?? { qty: 0, avg: 0 }
  const nq = pos.qty + qty
  const avg = (pos.qty * pos.avg + qty * price) / nq
  return { ...p, cash: p.cash - cost, fees: p.fees + FEE, positions: { ...p.positions, [sym]: { qty: nq, avg } } }
}

export function sell(p: Portfolio, sym: string, qty: number, price: number): Portfolio | string {
  if (!Number.isInteger(qty) || qty <= 0) return 'Quantity must be a whole number of things. You cannot sell half a pigeon.'
  const pos = p.positions[sym]
  if (!pos || pos.qty < qty) return 'You can’t sell what you don’t own. Short selling is banned: pigeons are short enough already.'
  const positions = { ...p.positions }
  const left = pos.qty - qty
  if (left === 0) delete positions[sym]
  else positions[sym] = { qty: left, avg: pos.avg }
  return {
    ...p,
    cash: p.cash + qty * price - FEE,
    fees: p.fees + FEE,
    realized: p.realized + qty * (price - pos.avg) - FEE,
    positions,
  }
}

export function equity(p: Portfolio, prices: Record<string, number>): number {
  let v = p.cash
  for (const [sym, pos] of Object.entries(p.positions)) v += pos.qty * (prices[sym] ?? pos.avg)
  return v
}

export function fmt(n: number, digits?: number): string {
  const d = digits ?? (Math.abs(n) >= 100 ? 2 : Math.abs(n) >= 1 ? 3 : 4)
  return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
}

export const pct = (n: number) => `${n >= 0 ? '+' : ''}${(n * 100).toFixed(2)}%`
