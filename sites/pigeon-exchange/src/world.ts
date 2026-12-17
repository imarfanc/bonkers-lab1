// Everything that changes on the exchange, in one reducer.
import {
  BREAKER_TICKS,
  INSTRUMENTS,
  START_CASH,
  addShock,
  bidAsk,
  buy,
  createMarket,
  equity,
  fmt,
  makeNews,
  newPortfolio,
  sell,
  stepMarket,
  type Market,
  type News,
  type Portfolio,
} from './market'

export type Side = 'buy' | 'sell'
export type OrderKind = 'market' | 'limit'

export interface Order { id: number; side: Side; sym: string; qty: number; limit: number; placed: number }
export interface Fill { id: number; tick: number; side: Side; sym: string; qty: number; price: number; how: string }
export interface Notice { id: number; kind: 'success' | 'error' | 'info' | 'warning'; text: string }

export interface Badge { id: string; emoji: string; name: string; desc: string }

export const BADGES: Badge[] = [
  { id: 'first', emoji: '🐣', name: 'Fledgling', desc: 'Made your first trade. Please stop bringing it up at parties.' },
  { id: 'profit', emoji: '🌻', name: 'Seed Money', desc: 'Booked a realized profit. Every single seed of it is imaginary.' },
  { id: 'loss', emoji: '🪦', name: 'Learning Experience', desc: 'Booked a realized loss. Very character building.' },
  { id: 'limit', emoji: '🎯', name: 'Patient Bird', desc: 'Had a limit order filled. You waited, like a pigeon by a bench.' },
  { id: 'whale', emoji: '🐋', name: 'Pigeon Whale', desc: 'Equity over 🌻12,000. Pigeons now follow you around. (They did before.)' },
  { id: 'statue', emoji: '🗿', name: 'Landed Gentry', desc: 'Own 10 or more Statue Perching Rights. The view is magnificent.' },
  { id: 'manip', emoji: '🧑‍⚖️', name: 'Under Investigation', desc: 'Threw breadcrumbs to move the market. The Commission is watching. It is a pigeon.' },
  { id: 'breaker', emoji: '⛔', name: 'Front Row Seat', desc: 'Saw a COO-rcuit breaker trip. Nobody was hurt except a croissant.' },
  { id: 'broke', emoji: '🥀', name: 'Bird-ruptcy Watch', desc: 'Equity fell below 🌻5,000. A pigeon has started to feel sorry for you.' },
]

export interface World {
  market: Market
  news: News[]
  newsId: number
  nextNewsAt: number
  portfolio: Portfolio
  orders: Order[]
  fills: Fill[]
  equityHist: number[]
  notices: Notice[]
  seq: number
  badges: string[]
  pigeonVisit: boolean
  crumbReadyAt: number
}

export type Action =
  | { type: 'tick' }
  | { type: 'trade'; side: Side; sym: string; qty: number; kind: OrderKind; limit: number }
  | { type: 'cancel'; id: number }
  | { type: 'crumbs' }
  | { type: 'dismissPigeon' }
  | { type: 'reset' }

export const CRUMB_COST = 50
export const CRUMB_COOLDOWN = 25

export function initWorld(): World {
  const market = createMarket()
  const welcome: News = {
    id: 0, tick: market.tick, kind: 'OFFICIAL', sym: 'COO', impact: 0,
    text: 'The Pigeon Exchange is open. Members are reminded that all seeds are imaginary and no pigeon has consented to being traded.',
  }
  return {
    market,
    news: [welcome],
    newsId: 1,
    nextNewsAt: market.tick + 4,
    portfolio: newPortfolio(),
    orders: [],
    fills: [],
    equityHist: [START_CASH],
    notices: [],
    seq: 1,
    badges: [],
    pigeonVisit: false,
    crumbReadyAt: 0,
  }
}

const prices = (m: Market) => Object.fromEntries(Object.values(m.quotes).map((q) => [q.sym, q.price]))

function notice(w: World, kind: Notice['kind'], text: string): World {
  return { ...w, seq: w.seq + 1, notices: [...w.notices, { id: w.seq, kind, text }].slice(-20) }
}

function award(w: World, id: string): World {
  if (w.badges.includes(id)) return w
  const b = BADGES.find((x) => x.id === id)
  if (!b) return w
  return notice({ ...w, badges: [...w.badges, id] }, 'success', `${b.emoji} Badge unlocked: ${b.name}. ${b.desc}`)
}

function recordFill(w: World, side: Side, sym: string, qty: number, price: number, how: string, before: Portfolio): World {
  let next: World = { ...w, seq: w.seq + 1, fills: [{ id: w.seq, tick: w.market.tick, side, sym, qty, price, how }, ...w.fills].slice(0, 60) }
  next = award(next, 'first')
  const gained = next.portfolio.realized - before.realized
  if (side === 'sell' && gained > 0) next = award(next, 'profit')
  if (side === 'sell' && gained < 0) next = award(next, 'loss')
  if ((next.portfolio.positions.PRCH?.qty ?? 0) >= 10) next = award(next, 'statue')
  return next
}

function execute(w: World, side: Side, sym: string, qty: number, how: string): World {
  const q = w.market.quotes[sym]
  const { bid, ask } = bidAsk(q.price)
  const price = side === 'buy' ? ask : bid
  const res = side === 'buy' ? buy(w.portfolio, sym, qty, price) : sell(w.portfolio, sym, qty, price)
  if (typeof res === 'string') return notice(w, 'error', res)
  const before = w.portfolio
  const next = recordFill({ ...w, portfolio: res }, side, sym, qty, price, how, before)
  const unit = INSTRUMENTS.find((i) => i.sym === sym)?.unit ?? 'units'
  return notice(next, 'info', `${side === 'buy' ? 'Bought' : 'Sold'} ${qty} ${sym} (${unit}) at 🌻${fmt(price)}. Pigeon tax: 🌻1.`)
}

export function reducer(w: World, a: Action): World {
  switch (a.type) {
    case 'tick': {
      let market = stepMarket(w.market)
      let next: World = { ...w, market }
      const tick = market.tick

      if (tick >= w.nextNewsAt) {
        const n = makeNews(w.newsId, tick)
        market = addShock(market, n.sym, n.impact)
        next = { ...next, market, news: [n, ...w.news].slice(0, 40), newsId: w.newsId + 1, nextNewsAt: tick + 7 + Math.floor(Math.random() * 8) }
      }

      for (const q of Object.values(market.quotes)) {
        if (q.haltedUntil === tick + BREAKER_TICKS) {
          next = notice(next, 'warning', `⛔ COO-RCUIT BREAKER: ${q.sym} moved too fast and is halted for ${BREAKER_TICKS} ticks. Everyone is told to breathe into a paper bag (no crumbs in it).`)
          next = award(next, 'breaker')
        }
      }

      // Limit orders fill when the market reaches them.
      const remaining: Order[] = []
      for (const o of next.orders) {
        const q = market.quotes[o.sym]
        const { bid, ask } = bidAsk(q.price)
        const hit = q.haltedUntil <= tick && (o.side === 'buy' ? ask <= o.limit : bid >= o.limit)
        if (!hit) { remaining.push(o); continue }
        const filled = execute(next, o.side, o.sym, o.qty, 'limit')
        if (filled.fills[0]?.id !== next.fills[0]?.id) next = award(filled, 'limit')
        else next = notice(filled, 'warning', `Limit order #${o.id} cancelled. The pigeon looked at you with pity.`)
      }
      next = { ...next, orders: remaining }

      const eq = equity(next.portfolio, prices(market))
      next = { ...next, equityHist: [...next.equityHist, eq].slice(-240) }
      if (eq >= 12000) next = award(next, 'whale')
      if (eq < 5000) next = award(next, 'broke')
      if (eq < 4000 && !next.badges.includes('pigeon')) next = { ...next, pigeonVisit: true, badges: [...next.badges, 'pigeon'] }
      return next
    }

    case 'trade': {
      const q = w.market.quotes[a.sym]
      if (!q) return w
      if (q.haltedUntil > w.market.tick) return notice(w, 'error', `${a.sym} is halted. The COO-rcuit breaker says no. Try again when it stops cooing.`)
      if (!Number.isInteger(a.qty) || a.qty <= 0) return notice(w, 'error', 'Quantity must be a whole number. Fractional pigeons are frowned upon.')
      if (a.kind === 'market') return execute(w, a.side, a.sym, a.qty, 'market')
      if (!(a.limit > 0)) return notice(w, 'error', 'A limit price must be above zero. Even crumbs have standards.')
      const { bid, ask } = bidAsk(q.price)
      if ((a.side === 'buy' && ask <= a.limit) || (a.side === 'sell' && bid >= a.limit)) return execute(w, a.side, a.sym, a.qty, 'limit (instant)')
      const order: Order = { id: w.seq, side: a.side, sym: a.sym, qty: a.qty, limit: a.limit, placed: w.market.tick }
      return notice({ ...w, seq: w.seq + 1, orders: [...w.orders, order] }, 'info', `Limit order #${order.id} placed: ${a.side} ${a.qty} ${a.sym} at 🌻${fmt(a.limit)}. A pigeon is now waiting on your behalf.`)
    }

    case 'cancel':
      return notice({ ...w, orders: w.orders.filter((o) => o.id !== a.id) }, 'info', `Order #${a.id} cancelled. The waiting pigeon has wandered off.`)

    case 'crumbs': {
      if (w.market.tick < w.crumbReadyAt) return notice(w, 'warning', 'Your hands are still covered in crumbs. Wait a moment.')
      if (w.portfolio.cash < CRUMB_COST) return notice(w, 'error', 'You can’t afford the crumbs. This is a new low, even for this exchange.')
      let market = addShock(w.market, 'CRMB', 0.06)
      market = addShock(market, 'COO', 0.03)
      const n: News = { id: w.newsId, tick: w.market.tick, kind: 'OFFICIAL', sym: 'CRMB', impact: 0.06,
        text: 'Seed Exchange Commission opens inquiry into “suspicious crumb activity” near your bench. Investigator is a pigeon. Investigator is eating the evidence.' }
      const next: World = {
        ...w, market,
        portfolio: { ...w.portfolio, cash: w.portfolio.cash - CRUMB_COST },
        news: [n, ...w.news].slice(0, 40), newsId: w.newsId + 1,
        crumbReadyAt: w.market.tick + CRUMB_COOLDOWN,
      }
      return award(notice(next, 'warning', `You threw 🌻${CRUMB_COST} worth of breadcrumbs. CRMB and COO are about to have a very good afternoon.`), 'manip')
    }

    case 'dismissPigeon':
      return { ...w, pigeonVisit: false }

    case 'reset': {
      const fresh = initWorld()
      return notice({ ...fresh, seq: w.seq + 1, notices: w.notices }, 'info', 'Bird-ruptcy declared. You have been issued 🌻10,000 fresh imaginary seeds and a stern look.')
    }
  }
}
