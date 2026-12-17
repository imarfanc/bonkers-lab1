// The Council's rulings. Every form goes to a dragon, and the dragon decides. Pure logic, so node can test it.
import { COMPETENCIES, INCIDENTS, LEAVE_KINDS, OUTCOMES, type Competency, type Incident, type LeaveType, type Outcome } from './data.ts'

export interface LeaveForm {
  type: LeaveType
  amount: number
  start: string
  cover: string
  note?: string
}

export interface ComplaintForm {
  knight: string
  incident: Incident
  shine: number // 1..5, how shiny the armour was
  annoyance: number // 1..10
  moonsAgo: number
  outcome: Outcome
  details?: string
}

export interface ReviewForm {
  self: Record<Competency, number>
  villages: number
  achievement: string
}

export type Submission =
  | { kind: 'leave'; data: LeaveForm }
  | { kind: 'complaint'; data: ComplaintForm }
  | { kind: 'review'; data: ReviewForm }

export type Verdict = 'approved' | 'singed' | 'denied' | 'escalated' | 'eaten'

export interface Ruling {
  verdict: Verdict
  stamp: string
  title: string
  body: string
  judge: string
  /** For leave: days to take off the balance. For reviews: the final rating label. */
  deductDays?: number
  rating?: string
}

export const STAGES = [
  { title: 'Received', content: 'Dropped in the in-tray (a smouldering crater).' },
  { title: 'Middle management', content: 'Bramblescorch reads it, sniffs it, maybe chews it.' },
  { title: 'Fire test', content: 'Held over a flame to check for invisible ink and lies.' },
  { title: 'The Council', content: 'The Elder Wyrm opens one eye and rules.' },
]

const JUDGES = ['The Elder Wyrm', 'Mildred Scalebright, CDRO', 'Bramblescorch (acting, unsupervised)', 'Pyrrhus & Pyrrhus, Legal']

export function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const pick = <T,>(list: T[], seed: number, salt = 0): T => list[(seed + salt * 2654435761) % list.length]

export function leaveDays(type: LeaveType, amount: number): number {
  const kind = LEAVE_KINDS.find((k) => k.key === type)
  return Math.round(kind?.unit === 'years' ? amount * 365 : amount)
}

export function formatDays(days: number, unit: 'days' | 'years'): string {
  if (unit === 'years') {
    const y = days / 365
    return `${Number.isInteger(y) ? y : y.toFixed(1)} year${y === 1 ? '' : 's'}`
  }
  return `${days} day${days === 1 ? '' : 's'}`
}

export function summarize(sub: Submission): string {
  switch (sub.kind) {
    case 'leave': {
      const kind = LEAVE_KINDS.find((k) => k.key === sub.data.type)
      return `${kind?.label ?? 'Leave'}: ${sub.data.amount} ${kind?.unit ?? 'days'}, starting "${sub.data.start}"`
    }
    case 'complaint': {
      const inc = INCIDENTS.find((i) => i.key === sub.data.incident)
      return `Complaint about ${sub.data.knight || 'an unnamed knight'}: ${inc?.label.toLowerCase() ?? 'misconduct'}`
    }
    case 'review':
      return `Self-review, ${sub.data.villages} village${sub.data.villages === 1 ? '' : 's'} scorched`
  }
}

export function reviewScore(data: ReviewForm): number {
  // Half your own opinion, half your manager's, minus villages. Fire safety counts double, sadly.
  let total = 0
  let weight = 0
  for (const c of COMPETENCIES) {
    const w = c.key === 'fireSafety' ? 2 : 1
    total += ((data.self[c.key] + c.manager) / 2) * w
    weight += w
  }
  const bonus = data.achievement.trim().length > 3 ? 0.2 : 0
  const raw = total / weight + bonus - Math.min(3, data.villages * 0.5)
  return Math.max(1, Math.min(5, Math.round(raw * 10) / 10))
}

export function ratingLabel(score: number): string {
  if (score >= 4.4) return 'Exceeds Expectations (Terrifyingly)'
  if (score >= 3.8) return 'Strong Performer (Lightly Smoking)'
  if (score >= 3) return 'Meets Expectations (Lukewarm)'
  if (score >= 2) return 'Needs Improvement (Damp)'
  return 'Placed on a Performance Improvement Pyre'
}

export function rule(sub: Submission, balances: Record<LeaveType, number>): Ruling {
  const seed = hash(JSON.stringify(sub))
  const judge = pick(JUDGES, seed)

  // One form in thirty is eaten by middle management, regardless of merit. This is policy.
  if (seed % 30 === 7) {
    return {
      verdict: 'eaten',
      stamp: 'EATEN',
      title: 'Your form was eaten',
      body: 'Bramblescorch reports that the form "smelled of parchment and ambition" and ate it before reading. Please resubmit in triplicate, on something less delicious.',
      judge: 'Bramblescorch (with crumbs on his snout)',
    }
  }

  if (sub.kind === 'leave') {
    const d = sub.data
    const kind = LEAVE_KINDS.find((k) => k.key === d.type)!
    const days = leaveDays(d.type, d.amount)
    const left = balances[d.type]
    if (days <= 0) {
      return { verdict: 'denied', stamp: 'DENIED', title: 'Zero leave is not leave', body: 'You have requested no time off. The Council admires the work ethic and is deeply suspicious of it.', judge }
    }
    if (days > left) {
      return {
        verdict: 'denied',
        stamp: 'DENIED',
        title: 'Not enough leave left',
        body: `You asked for ${formatDays(days, kind.unit)} but only have ${formatDays(left, kind.unit)}. Try a nap. Naps are unlimited and nobody tracks them, except Doris.`,
        judge,
      }
    }
    if (d.cover.startsWith('Nobody')) {
      return {
        verdict: 'singed',
        stamp: 'APPROVED*',
        title: 'Approved, with a scorch mark',
        body: 'Leave granted, but with nobody covering your hoard, any knight who wanders in may help himself. The Council finds this hilarious and has bought popcorn.',
        judge,
        deductDays: days,
      }
    }
    const bodies: Record<LeaveType, string> = {
      hibernation: `Sleep well. Your mail will be forwarded to the cave, where it will be used as kindling. Wake-up call booked for ${formatDays(days, 'years')} from "${d.start.toLowerCase()}".`,
      molting: 'Approved, provided you shed somewhere other than the break room. The old skin may be donated to the Lost Property museum.',
      clutch: 'Congratulations! The Council sends a warm (dangerously warm) welcome to the eggs. Please do not bring them to the all-hands.',
      sabbatical: 'Approved. Please return from the volcano with the same number of wings you left with. Lava is not a valid out-of-office reply.',
      bereavement: 'Our condolences on the loss of your treasure. A moment of silence was held. Smoulder from Accounts wept a single molten tear.',
      goldnap: 'Approved. The wellness committee reminds you to rotate every hour, so the coins do not leave a pattern on your belly.',
    }
    if (d.type === 'hibernation' && days > 50 * 365) {
      return {
        verdict: 'escalated',
        stamp: 'ESCALATED',
        title: 'Approved by the Elder, eventually',
        body: `${bodies.hibernation} Anything over fifty years needs the Elder Wyrm to sign, so we woke them. They were not pleased. They signed it with a claw, through the desk.`,
        judge: 'The Elder Wyrm (grumpy)',
        deductDays: days,
      }
    }
    return { verdict: 'approved', stamp: 'APPROVED', title: `${kind.label} approved`, body: bodies[d.type], judge, deductDays: days }
  }

  if (sub.kind === 'complaint') {
    const d = sub.data
    const name = d.knight.trim() || 'the knight'
    const outcome = OUTCOMES.find((o) => o.key === d.outcome)!
    if (d.outcome === 'eat') {
      return {
        verdict: 'denied',
        stamp: 'DENIED',
        title: 'You may not eat the knight',
        body: `Eating ${name} is a Level 4 Action and needs Form 9-D, two witnesses and a cooling-off period of no less than one century. Legal has noted your enthusiasm. They also want to know if he has a brother.`,
        judge: 'Pyrrhus & Pyrrhus, Legal',
      }
    }
    if (d.moonsAgo > 120) {
      return {
        verdict: 'denied',
        stamp: 'TIME-BARRED',
        title: 'This was a very long time ago',
        body: `${d.moonsAgo} moons ago? ${name} is almost certainly a statue in a town square now. You may file a complaint with the pigeons instead.`,
        judge,
      }
    }
    if (d.incident === 'singing') {
      return {
        verdict: 'approved',
        stamp: 'UPHELD',
        title: 'Complaint upheld',
        body: `${name} has been booked onto the mandatory "Indoor Voices for Outdoor People" workshop. His lute has been confiscated and placed in the hoard, where it belongs.`,
        judge,
      }
    }
    if (d.shine >= 5 && d.incident !== 'slaying') {
      return {
        verdict: 'singed',
        stamp: 'UPHELD*',
        title: 'Upheld, armour confiscated',
        body: `The armour was rated five out of five for shininess, which makes it hoard-grade. ${name} will be asked to leave it at reception. The complaint is upheld and the armour is, frankly, gorgeous.`,
        judge,
      }
    }
    if (d.annoyance >= 9 || d.incident === 'slaying') {
      return {
        verdict: 'escalated',
        stamp: 'ESCALATED',
        title: 'Escalated to the Elder Wyrm',
        body: `Given the seriousness, the Elder will handle this personally with ${outcome.label.toLowerCase()}. ${name} has been sent a letter. The letter is on fire. That is standard.`,
        judge: 'The Elder Wyrm',
      }
    }
    return {
      verdict: 'approved',
      stamp: 'UPHELD',
      title: 'Complaint upheld',
      body: `HR has reviewed the incident and agreed that ${name} was being a nuisance. Outcome granted: ${outcome.label.toLowerCase()}. Please keep all claws inside the meeting room.`,
      judge,
    }
  }

  const score = reviewScore(sub.data)
  const rating = ratingLabel(score)
  if (sub.data.villages >= 6) {
    return {
      verdict: 'singed',
      stamp: 'NOTED',
      title: rating,
      body: `Score ${score} out of 5. Your hoarding is excellent, but ${sub.data.villages} villages is ${sub.data.villages} more than the target of zero. Fire safety training has been booked. Doris will lead it. Please be kind to Doris.`,
      judge: 'Mildred Scalebright, CDRO',
      rating,
    }
  }
  const praise = sub.data.achievement.trim()
    ? `Your proudest moment, "${sub.data.achievement.trim().slice(0, 80)}", was read aloud at the Council and received several approving snorts.`
    : 'You left the achievements box empty, which the Council reads as modesty, or a cover-up.'
  return {
    verdict: score >= 3 ? 'approved' : 'singed',
    stamp: score >= 3 ? 'SIGNED OFF' : 'SEE ME',
    title: rating,
    body: `Score ${score} out of 5. ${praise} ${score >= 4.4 ? 'A bonus of one (1) goblet has been added to your hoard.' : score >= 3 ? 'Keep smouldering.' : 'A development plan has been drafted. It is mostly breathing exercises.'}`,
    judge,
    rating,
  }
}
