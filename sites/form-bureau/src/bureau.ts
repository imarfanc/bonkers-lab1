// The rules of the Ministry of Unnecessary Paperwork. Pure logic, no React.

export type Phase = 'lobby' | 'form' | 'stamps' | 'review' | 'certificate'

export interface Application {
  name: string
  previousName: string
  dob: string
  favouriteNumber: number
  heightStaples: number
  purpose: string
  explanation: string
  completing: string
  readInstructions: boolean
  ink: string
  confidence: number
  signature: string
  declaration: boolean
}

/** A validator returns an error message, or null when the Bureau is (briefly) satisfied. */
export type Rule<T> = (value: T, all: Partial<Application>) => string | null

export const rules = {
  name: ((v: string) => {
    const s = (v ?? '').trim()
    if (!s) return 'A name is required. Even a small one.'
    if (s.length < 2) return 'Names must be at least two letters long. One letter is an initial, which is Form 9-I.'
    if (/\d/.test(s)) return 'Numbers are for queues. Please remove the numbers from your name.'
    if (!/[A-Za-z]/.test(s)) return 'Your name must contain at least one letter of the alphabet. Any letter. We\u2019re not fussy.'
    if (s !== s.toUpperCase()) return 'Names must be in BLOCK CAPITALS. Your name is not currently a block.'
    return null
  }) satisfies Rule<string>,

  previousName: ((v: string, all) => {
    const s = (v ?? '').trim()
    if (!s) return 'Required. If you have no previous name, write the name you would have had.'
    if (s.toUpperCase() === (all.name ?? '').trim().toUpperCase()) return 'Your previous name cannot be your current name. That is your current name.'
    if (s !== s.toUpperCase()) return 'Previous names must also be in BLOCK CAPITALS, retroactively.'
    return null
  }) satisfies Rule<string>,

  dob: ((v: string) => {
    const s = (v ?? '').trim()
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s)
    if (!m) return 'Please use the format DD/MM/YYYY. The slashes are mandatory and must lean to the right.'
    const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])]
    const date = new Date(y, mo - 1, d)
    if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return 'That date does not exist. Please choose one of the dates that exist.'
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (date > today) return 'Future births are handled by the Bureau of Future Births, which has not opened yet.'
    if (date.getTime() === today.getTime()) return 'Applicants born today must be accompanied by a parent and Form 1-A.'
    if (y < 1850) return 'Applicants over 175 years old must use the historic entrance.'
    return null
  }) satisfies Rule<string>,

  favouriteNumber: ((v: number | null | undefined) => {
    if (v === null || v === undefined || Number.isNaN(v)) return 'Everybody has a favourite number. Please disclose yours.'
    if (!Number.isInteger(v)) return 'Whole numbers only. We don\u2019t have the forms for fractions.'
    if (v === 7) return '7 is reserved for staff.'
    if (v < 1 || v > 10) return 'Favourite numbers must be between 1 and 10. Higher favourites require Form 11-UP.'
    return null
  }) satisfies Rule<number | null | undefined>,

  heightStaples: ((v: number | null | undefined) => {
    if (v === null || v === undefined || Number.isNaN(v)) return 'Height is required, in staples.'
    if (v <= 0) return 'Applicants must have a height. It can be modest.'
    if (v > 400) return 'Applicants over 400 staples tall must use the tall door, at the back, up the stairs.'
    return null
  }) satisfies Rule<number | null | undefined>,

  purpose: ((v: string) => {
    if (!v) return 'Please state your purpose. "Just looking" is not a purpose.'
    if (v === 'return') return 'Returns are processed on Form 27-B, which you are currently filling in. Please pick another reason so that you can finish returning it.'
    return null
  }) satisfies Rule<string>,

  explanation: ((v: string) => {
    const n = wordCount(v)
    if (n < 12) return `Please explain in no fewer than 12 words. You have used ${n}. We can wait.`
    if (n > 15) return `No more than 15 words, please. You have used ${n}. Brevity is a virtue, and a requirement.`
    return null
  }) satisfies Rule<string>,

  completing: ((v: string) => {
    if (!v) return 'Please indicate whether you are completing this form.'
    if (v === 'no') return 'Then who is? Please ask them to come to the window.'
    return null
  }) satisfies Rule<string>,

  readInstructions: ((v: boolean) => (v ? null : 'You must confirm you have read the instructions you were not given.')) satisfies Rule<boolean>,

  ink: ((v: string) => {
    if (!v) return 'Choose an ink. The pen will not choose for you.'
    if (v === 'blue' && new Date().getDay() !== 2) return 'Blue ink is for Tuesdays. Today is not a Tuesday. We checked.'
    if (v === 'invisible') return 'We\u2019ll take your word for it. (We won\u2019t.)'
    return null
  }) satisfies Rule<string>,

  confidence: ((v: number) => {
    if (v === undefined || v === null) return 'Please indicate your confidence.'
    if (v < 60) return 'Under-confident applicants must attach Form 12-F (Reassurance).'
    if (v > 80) return 'Over-confidence is a separate form. Please be less sure.'
    return null
  }) satisfies Rule<number>,

  signature: ((v: string) => {
    if (!v) return 'Please sign in the box. The box is the rectangle.'
    const points = Number(v.split('|')[0])
    if (points < 25) return 'Signature too tentative. Sign like you mean it, but not too much.'
    if (points > 1400) return 'Signature too confident. Please sign with less flourish.'
    return null
  }) satisfies Rule<string>,

  declaration: ((v: boolean) => (v ? null : 'You must declare that you have declared what you declared.')) satisfies Rule<boolean>,
}

export function wordCount(s: string | undefined): number {
  return (s ?? '').trim().split(/\s+/).filter(Boolean).length
}

export const PURPOSES = [
  { value: 'stamp', label: 'To obtain permission to apply for a stamp' },
  { value: 'unsure', label: 'Unsure; was told to come here by a sign' },
  { value: 'warm', label: 'It was raining and it is warm in here' },
  { value: 'return', label: 'To return a Form 27-B I should not have received' },
]

// The waiting room.

export const QUEUE_UPDATES = [
  'Window 2 is closed for lunch. Window 2 has always been closed for lunch.',
  'The queue has been reorganised alphabetically by number.',
  'Please do not take a number to ask about the numbers.',
  'A pigeon has been seated. It had a number.',
  'This is now a waiting waiting room. Please wait to begin waiting.',
  'Window 3 has been renamed Window 4. Window 4 is unaffected.',
  'Clerk Pemberton has finished a crossword clue. The room applauds quietly.',
  'The water cooler is out of order. It is still cooler than you.',
  'Reminder: smiling in the queue is permitted only between numbers.',
  'The number board is being serviced by the number board technician, who is waiting.',
  'Lost property: one umbrella, one patience. Please collect from Window 9 of 3.',
  'Applicants are reminded that the chairs are decorative.',
  'Form 1-A (Request for Form 1-A) is temporarily out of stock. Please fill in Form 1-A to request more.',
  'The fluorescent light is flickering on purpose. It is a mood.',
]

export const PAMPHLETS = [
  'So You\u2019ve Been Asked to Wait: A Beginner\u2019s Guide',
  'Staples and You: Understanding Your Height',
  'Triplicate, Quadruplicate and Beyond: Know Your Copies',
  'Is This the Right Queue? (Spoiler: It Is a Queue)',
  'Your Rights as an Applicant (Pamphlet Not Found)',
  'Ink: Black, and Other Black',
]

export const ESTIMATES = ['about 3 minutes', 'two short eternities', 'soon-ish', 'one crossword', 'less than last time', 'not long now (estimate)', 'a moderate while']

export function randomQueueNumber(rand: () => number = Math.random): number {
  return 430 + Math.floor(rand() * 60)
}

export const fmtNumber = (n: number) => `B-${String(n).padStart(4, '0')}`

// Stamps.

export type StampKind = 'RECEIVED' | 'APPROVED' | 'COPY' | 'FILED' | 'DENIED' | 'OVERRULED' | 'STAMPED'

export const STAMPS: { kind: StampKind; color: string; note: string }[] = [
  { kind: 'RECEIVED', color: '#b91c1c', note: 'Confirms the paper exists.' },
  { kind: 'APPROVED', color: '#15803d', note: 'Approves. Use sparingly.' },
  { kind: 'COPY', color: '#1d4ed8', note: 'For copies. All three are copies.' },
  { kind: 'FILED', color: '#6d28d9', note: 'Filed under F, for Filed.' },
  { kind: 'DENIED', color: '#991b1b', note: 'Tempting. Do not.' },
  { kind: 'OVERRULED', color: '#1f2937', note: 'Cancels one DENIED.' },
]

export const STAMPED: { kind: StampKind; color: string; note: string } = { kind: 'STAMPED', color: '#9a3412', note: 'Stamps that it was stamped.' }

export type CopyKey = 'white' | 'yellow' | 'pink'

export const COPIES: { key: CopyKey; label: string; who: string; needs: StampKind[] }[] = [
  { key: 'white', label: 'White copy', who: 'For the Bureau', needs: ['RECEIVED', 'APPROVED'] },
  { key: 'yellow', label: 'Yellow copy', who: 'For you (we keep it)', needs: ['RECEIVED', 'COPY'] },
  { key: 'pink', label: 'Pink copy', who: 'For the shredder', needs: ['FILED'] },
]

export interface PlacedStamp {
  id: number
  kind: StampKind
  x: number
  y: number
  rot: number
  /** How much ink was on the stamp, 0..1. */
  ink?: number
}

export interface CopyCheck {
  missing: StampKind[]
  unruled: number
  ok: boolean
}

export function checkCopy(needs: StampKind[], stamps: PlacedStamp[]): CopyCheck {
  const has = (k: StampKind) => stamps.some((s) => s.kind === k)
  const missing = needs.filter((k) => !has(k))
  const denied = stamps.filter((s) => s.kind === 'DENIED').length
  const overruled = stamps.filter((s) => s.kind === 'OVERRULED').length
  const unruled = Math.max(0, denied - overruled)
  return { missing, unruled, ok: missing.length === 0 && unruled === 0 }
}

// The clerk.

export type ObjectionKind = 'staple' | 'warm' | 'stamped' | 'rotate' | 'bell' | 'initials'

export const OBJECTIONS: { kind: ObjectionKind; code: string; line: string }[] = [
  { kind: 'staple', code: 'R-04', line: 'This form is unstapled. Forms must be stapled in the upper-left corner. Our upper-left, not yours.' },
  { kind: 'warm', code: 'R-17', line: 'This form is still warm from the photocopier. Forms must be submitted at room temperature.' },
  { kind: 'stamped', code: 'R-22', line: 'You have stamped this form, but there is no stamp to say that it has been stamped.' },
  { kind: 'rotate', code: 'R-31', line: 'This form is facing the wrong way. Please face it the right way.' },
  { kind: 'bell', code: 'R-00', line: 'I\u2019m on my break. Please ring the bell three times to indicate urgency, then wait.' },
  { kind: 'initials', code: 'R-09', line: 'Every section must be initialled with the pen that is chained to the desk.' },
]

export function pickObjections(n: number, rand: () => number = Math.random): ObjectionKind[] {
  const pool = OBJECTIONS.map((o) => o.kind)
  const out: ObjectionKind[] = []
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0])
  return out
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return (parts.map((p) => p[0]).join('').slice(0, 3) || 'XX').toUpperCase()
}

export function certificateNumber(queue: number, rand: () => number = Math.random): string {
  return `27B-${queue}-${Math.floor(1000 + rand() * 9000)}-${'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(rand() * 24)]}`
}

export function formatDuration(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(s / 60)} min ${s % 60} s`
}
