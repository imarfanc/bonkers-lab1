// The shift: one reducer that owns the queue, the stability meter and the clock.

import {
  CATEGORY,
  CSAT,
  STABILITY_DELTA,
  UNIVERSAL_MACRO,
  customReplyFor,
  decayPerSecond,
  makeTicket,
  pick,
  rollOutcome,
  scoreCustom,
  type Fix,
  type Outcome,
  type Severity,
  type Ticket,
} from './tickets'

export const SHIFT_SECONDS = 240
export const MAX_OPEN = 12

export type Tone = 'info' | 'good' | 'bad' | 'warn'
export interface LogEntry {
  id: number
  at: number
  text: string
  tone: Tone
}

export interface Stats {
  great: number
  ok: number
  backfire: number
  escalated: number
  handleTimes: number[]
  csat: number[]
  peakOpen: number
  minStability: number
}

export interface Game {
  phase: 'intro' | 'shift' | 'summary'
  startedAt: number
  now: number
  stability: number
  tickets: Ticket[]
  nextSpawnAt: number
  escalations: { ticket: Ticket; dueAt: number }[]
  log: LogEntry[]
  logSerial: number
  stats: Stats
  collapsed: boolean
}

export type Action =
  | { type: 'start'; now: number }
  | { type: 'tick'; now: number }
  | { type: 'fix'; id: string; fixId: string; now: number }
  | { type: 'custom'; id: string; text: string; now: number }
  | { type: 'escalate'; id: string; now: number }
  | { type: 'end'; now: number }
  | { type: 'reset' }

const emptyStats = (): Stats => ({ great: 0, ok: 0, backfire: 0, escalated: 0, handleTimes: [], csat: [], peakOpen: 0, minStability: 100 })

export const initialGame = (): Game => ({
  phase: 'intro',
  startedAt: 0,
  now: 0,
  stability: 100,
  tickets: [],
  nextSpawnAt: 0,
  escalations: [],
  log: [],
  logSerial: 0,
  stats: emptyStats(),
  collapsed: false,
})

function addLog(g: Game, text: string, tone: Tone, at: number): Game {
  const id = g.logSerial + 1
  return { ...g, logSerial: id, log: [{ id, at, text, tone }, ...g.log].slice(0, 40) }
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
const openCount = (g: Game) => g.tickets.filter((t) => t.status === 'open').length

/** Seconds between new tickets, getting busier as the shift goes on. */
function spawnGap(elapsed: number): number {
  const busy = Math.min(1, elapsed / SHIFT_SECONDS)
  return (12 - busy * 5 + Math.random() * 4) * 1000
}

function applyFix(g: Game, id: string, fix: Fix, odds: Fix['odds'], now: number, reply: (o: Outcome) => string, agentText: string): Game {
  const t = g.tickets.find((x) => x.id === id)
  if (!t || t.status !== 'open' || t.pending) return g
  const outcome = rollOutcome(odds)
  const pending = { until: now + 1300 + Math.random() * 900, outcome, reply: reply(outcome), label: fix.label }
  const tickets = g.tickets.map((x) =>
    x.id === id ? { ...x, pending, attempts: x.attempts + 1, messages: [...x.messages, { from: 'agent' as const, text: agentText, at: now }] } : x,
  )
  return { ...g, tickets }
}

function settle(g: Game, t: Ticket, now: number): Game {
  if (!t.pending) return g
  const { outcome, reply } = t.pending
  const cat = CATEGORY[t.category]
  let next: Game = { ...g, stability: clamp(g.stability + STABILITY_DELTA[outcome], 0, 100) }
  const handle = (now - t.createdAt) / 1000
  const messages = [...t.messages, { from: 'customer' as const, text: reply, at: now }]
  if (outcome === 'backfire') {
    const severity = Math.max(1, t.severity - 1) as Severity
    next.tickets = next.tickets.map((x) =>
      x.id === t.id
        ? { ...x, pending: undefined, severity, messages: [...messages, { from: 'system' as const, text: `Fix backfired. Severity raised to P${severity}. SLA reset, shorter, out of spite.`, at: now }], createdAt: now, sla: Math.max(30, x.sla - 15) }
        : x,
    )
    next.stats = { ...next.stats, backfire: next.stats.backfire + 1, csat: [...next.stats.csat, CSAT.backfire] }
    next = addLog(next, `${t.id} backfired. The timeline flinched.`, 'bad', now)
    if (Math.random() < 0.5 && openCount(next) < MAX_OPEN) {
      const follow = makeTicket(now, Math.random, { category: t.category, subject: pick(cat.followUps), customer: t.customer, severity: Math.max(1, t.severity - 1) as Severity })
      next.tickets = [follow, ...next.tickets]
      next = addLog(next, `${follow.id} spawned from ${t.id}. Consequences have consequences.`, 'warn', now)
    }
    return next
  }
  next.tickets = next.tickets.map((x) =>
    x.id === t.id
      ? { ...x, pending: undefined, status: 'resolved' as const, resolvedAt: now, outcome, messages: [...messages, { from: 'system' as const, text: `Resolved ${Math.round(handle)}s before it was opened.`, at: now }] }
      : x,
  )
  next.stats = { ...next.stats, [outcome]: next.stats[outcome] + 1, handleTimes: [...next.stats.handleTimes, handle], csat: [...next.stats.csat, CSAT[outcome]] }
  return addLog(next, outcome === 'great' ? `${t.id} resolved. The branch healed beautifully.` : `${t.id} resolved, a bit wonky. Timeline mostly OK.`, outcome === 'great' ? 'good' : 'info', now)
}

function tick(g: Game, now: number): Game {
  if (g.phase !== 'shift') return { ...g, now }
  const dt = Math.min(2, (now - g.now) / 1000)
  let next: Game = { ...g, now }

  // Customers finish "typing".
  for (const t of next.tickets) if (t.pending && now >= t.pending.until) next = settle(next, t, now)

  // Decay from open tickets, slow healing when the queue is empty.
  const open = next.tickets.filter((t) => t.status === 'open')
  const decay = open.reduce((sum, t) => sum + decayPerSecond(t, now), 0)
  const stability = clamp(next.stability + (open.length === 0 ? 0.6 * dt : -decay * dt), 0, 100)
  next = { ...next, stability, stats: { ...next.stats, peakOpen: Math.max(next.stats.peakOpen, open.length), minStability: Math.min(next.stats.minStability, stability) } }

  // New tickets.
  if (now >= next.nextSpawnAt) {
    if (open.length < MAX_OPEN) {
      const t = makeTicket(now)
      next = addLog({ ...next, tickets: [t, ...next.tickets] }, `${t.id} arrived from ${t.customer.era}.`, t.severity === 1 ? 'warn' : 'info', now)
    } else {
      next = addLog({ ...next, stability: clamp(next.stability - 3, 0, 100) }, 'Queue full. A ticket arrived retroactively and filed itself under "yesterday".', 'bad', now)
    }
    next.nextSpawnAt = now + spawnGap((now - next.startedAt) / 1000)
  }

  // Escalations come back from Tier ∞.
  const due = next.escalations.filter((e) => now >= e.dueAt)
  if (due.length) {
    next = { ...next, escalations: next.escalations.filter((e) => now < e.dueAt) }
    for (const e of due) {
      if (Math.random() < 0.5) {
        next = addLog({ ...next, stability: clamp(next.stability + 3, 0, 100) }, `Tier ∞ resolved ${e.ticket.id} by never having sold the trip.`, 'good', now)
      } else {
        const back = makeTicket(now, Math.random, {
          category: e.ticket.category,
          severity: 1,
          subject: `Re: Re: ${e.ticket.subject}`,
          customer: { name: 'You, from Tier ∞', era: '40 years from now', avatar: '🫵' },
        })
        back.messages = [{ from: 'customer', text: 'Sending this back. I was you once. I remember you sending this to me. Handle it, past me.', at: now }]
        next = addLog({ ...next, tickets: [back, ...next.tickets] }, `Tier ∞ bounced ${e.ticket.id} back as ${back.id}. Rude, but fair.`, 'warn', now)
      }
    }
  }

  if (next.stability <= 0) return addLog({ ...next, phase: 'summary', collapsed: true }, 'The timeline collapsed. Reality has been reset to factory settings.', 'bad', now)
  if ((now - next.startedAt) / 1000 >= SHIFT_SECONDS) return addLog({ ...next, phase: 'summary' }, 'Shift over. You clocked out at the time you clocked in.', 'info', now)
  return next
}

export function reducer(g: Game, a: Action): Game {
  switch (a.type) {
    case 'start': {
      const fresh: Game = { ...initialGame(), phase: 'shift', startedAt: a.now, now: a.now, nextSpawnAt: a.now + 9000 }
      fresh.tickets = [makeTicket(a.now - 20000), makeTicket(a.now - 8000), makeTicket(a.now)]
      return addLog(fresh, 'Clocked in. Your first shift was yesterday, apparently.', 'info', a.now)
    }
    case 'tick':
      return tick(g, a.now)
    case 'fix': {
      const t = g.tickets.find((x) => x.id === a.id)
      if (!t) return g
      const cat = CATEGORY[t.category]
      const fix = a.fixId === UNIVERSAL_MACRO.id ? UNIVERSAL_MACRO : cat.fixes.find((f) => f.id === a.fixId)
      if (!fix) return g
      return applyFix(g, a.id, fix, fix.odds, a.now, (o) => pick(cat.replies[o]), `Applied: ${fix.label}.`)
    }
    case 'custom': {
      const t = g.tickets.find((x) => x.id === a.id)
      const text = a.text.trim()
      if (!t || !text) return g
      const cat = CATEGORY[t.category]
      const custom: Fix = { id: 'custom', label: 'Custom reply', hint: '', odds: scoreCustom(text, cat) }
      return applyFix(g, a.id, custom, custom.odds, a.now, (o) => customReplyFor(o, text, cat), text)
    }
    case 'escalate': {
      const t = g.tickets.find((x) => x.id === a.id)
      if (!t || t.status !== 'open' || t.pending) return g
      const next: Game = {
        ...g,
        tickets: g.tickets.map((x) => (x.id === a.id ? { ...x, status: 'escalated' as const, resolvedAt: a.now } : x)),
        escalations: [...g.escalations, { ticket: t, dueAt: a.now + 18000 + Math.random() * 20000 }],
        stats: { ...g.stats, escalated: g.stats.escalated + 1 },
      }
      return addLog(next, `${t.id} escalated to Tier ∞ (your future self).`, 'info', a.now)
    }
    case 'end':
      return g.phase === 'shift' ? addLog({ ...g, phase: 'summary', now: a.now }, 'You ended the shift early. It ended late, from its point of view.', 'info', a.now) : g
    case 'reset':
      return initialGame()
  }
}

/** The shift clock runs backwards from 17:00 to 09:00. */
export function shiftClock(elapsed: number): string {
  const minutes = 17 * 60 - Math.min(SHIFT_SECONDS, Math.max(0, elapsed)) * ((8 * 60) / SHIFT_SECONDS)
  const h = Math.floor(minutes / 60)
  const m = Math.floor(minutes % 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
