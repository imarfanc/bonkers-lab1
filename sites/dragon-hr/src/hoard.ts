// Hoard Retirement Plan maths. Gold pieces (gp) are a made-up currency and cannot be spent anywhere, sadly.

export type Strategy = 'coins' | 'gems' | 'cursed'

export const STRATEGIES: { key: Strategy; label: string; growth: number; wobble: number; blurb: string }[] = [
  { key: 'coins', label: 'Coin Hoarder', growth: 0.008, wobble: 0.015, blurb: 'Safe and heavy. Coins mostly grow by you adding more coins.' },
  { key: 'gems', label: 'Gem Collector', growth: 0.015, wobble: 0.04, blurb: 'Balanced. Gems appreciate, and they are nice to look at in the dark.' },
  { key: 'cursed', label: 'Cursed Artifact Speculator', growth: 0.024, wobble: 0.085, blurb: 'Spicy. Big returns, unless the artifact curses the rest of the hoard.' },
]

export interface PlanInput {
  current: number // gp in the hoard today
  plunder: number // gp added per year
  years: number // years until retirement
  strategy: Strategy
  knightInsurance: boolean
}

export interface PlanPoint {
  year: number
  expected: number
  low: number
  high: number
  contributed: number
}

/** Employer match: half of your plunder, up to 1,000 gp a year. */
export const matchFor = (plunder: number) => Math.min(1000, plunder * 0.5)

export function project(input: PlanInput): PlanPoint[] {
  const s = STRATEGIES.find((x) => x.key === input.strategy) ?? STRATEGIES[0]
  // Insurance costs a little growth but halves the wobble (knights cannot steal what is insured, legally).
  const growth = s.growth - (input.knightInsurance ? 0.002 : 0)
  const wobble = s.wobble * (input.knightInsurance ? 0.5 : 1)
  const yearly = input.plunder + matchFor(input.plunder)
  const pts: PlanPoint[] = []
  let expected = input.current
  let contributed = input.current
  for (let y = 0; y <= input.years; y++) {
    if (y > 0) {
      expected = expected * (1 + growth) + yearly
      contributed += yearly
    }
    // Uncertainty grows with the square root of time. Knights and curses do the rest.
    const spread = Math.exp(1.2816 * wobble * Math.sqrt(y))
    pts.push({ year: y, expected, low: expected / spread, high: expected * spread, contributed })
  }
  return pts
}

export const MILESTONES = [
  { value: 100_000, label: 'Big enough to sleep on' },
  { value: 1_000_000, label: 'Mountain-sized' },
  { value: 10_000_000, label: 'Visible from space' },
]

export function formatGp(n: number): string {
  if (n >= 1e12) return `${(n / 1e12).toFixed(1)}T gp`
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B gp`
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M gp`
  if (n >= 1e4) return `${Math.round(n / 1e3)}k gp`
  return `${Math.round(n).toLocaleString('en-US')} gp`
}

/** A tidy axis maximum: 1, 2 or 5 times a power of ten. */
export function niceMax(v: number): number {
  if (v <= 0) return 1
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  for (const m of [1, 2, 5, 10]) if (m * p >= v) return m * p
  return 10 * p
}

export function retirementVerdict(final: number): string {
  if (final >= 10_000_000) return 'You will retire on a hoard so large it has its own weather.'
  if (final >= 1_000_000) return 'A comfortable retirement. You can sleep on gold in three different rooms.'
  if (final >= 100_000) return 'Enough to sleep on, if you curl up tight and do not mind the odd goblet in the ribs.'
  return 'At this rate you will retire on a modest pile, best described as "a tray".'
}
