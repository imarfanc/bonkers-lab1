// Ticket generation, fixes and outcomes for Paradox Desk. Pure logic, no React.

export type Category = 'grandfather' | 'duplicate' | 'dinosaur' | 'loop' | 'butterfly' | 'luggage' | 'billing' | 'spoilers'
export type Severity = 1 | 2 | 3 | 4
export type Outcome = 'great' | 'ok' | 'backfire'
export type Odds = readonly [great: number, ok: number, backfire: number]

export interface Fix {
  id: string
  label: string
  hint: string
  odds: Odds
}

export interface CategoryInfo {
  key: Category
  label: string
  emoji: string
  keywords: string[]
  subjects: string[]
  bodies: string[]
  fixes: Fix[]
  replies: Record<Outcome, string[]>
  followUps: string[]
}

export interface Customer {
  name: string
  era: string
  avatar: string
}

export interface Message {
  from: 'customer' | 'agent' | 'system'
  text: string
  at: number
}

export interface Ticket {
  id: string
  category: Category
  severity: Severity
  subject: string
  customer: Customer
  createdAt: number
  /** Seconds until the SLA breaches. */
  sla: number
  messages: Message[]
  status: 'open' | 'resolved' | 'escalated'
  resolvedAt?: number
  outcome?: Outcome
  /** While the customer "types" their answer. */
  pending?: { until: number; outcome: Outcome; reply: string; label: string }
  attempts: number
  /** Graph placement: 0..1 along the line, branch direction, branch length 0..1. */
  x: number
  dir: 1 | -1
  len: number
}

export const SLA_BY_SEVERITY: Record<Severity, number> = { 1: 45, 2: 70, 3: 100, 4: 140 }
export const SEVERITY_WEIGHT: Record<Severity, number> = { 1: 2, 2: 1.4, 3: 1, 4: 0.6 }
export const SEVERITY_LABEL: Record<Severity, string> = {
  1: 'P1 · Reality-threatening',
  2: 'P2 · Causality-adjacent',
  3: 'P3 · Mildly anachronistic',
  4: 'P4 · Could wait a century',
}

export const CATEGORIES: CategoryInfo[] = [
  {
    key: 'grandfather',
    label: 'Grandfather paradox',
    emoji: '👴',
    keywords: ['meet', 'dance', 'grand', 'introduce', 'match', 'love', 'restore', 'parents'],
    subjects: [
      'I stopped my grandparents from meeting and now my hand is see-through',
      'Accidentally befriended my grandmother. She is now dating me. Advise.',
      'My grandfather tripped over me in 1954 and never got up for the dance',
      'Am I still a customer if I was never born?',
    ],
    bodies: [
      'I only went back to buy a sandwich. Now I am flickering like a cheap lamp and my birth certificate says "pending".',
      'My family photos are empty except for a chair. The chair looks smug.',
      'I can still type but only in lowercase, which I assume is the first stage.',
    ],
    fixes: [
      { id: 'match', label: 'Dispatch a Matchmaking Unit to the 1954 dance', hint: 'Classic. Brings a small orchestra.', odds: [0.85, 0.12, 0.03] },
      { id: 'waiver', label: 'Issue Paradox Waiver TT-0', hint: 'Legally you exist. Physically, pending.', odds: [0.3, 0.55, 0.15] },
      { id: 'still', label: 'Advise customer to hold very still', hint: 'Works on bees. Rarely on causality.', odds: [0.05, 0.25, 0.7] },
      { id: 'refund', label: 'Refund the trip', hint: 'Refunds a person who may not exist.', odds: [0.1, 0.3, 0.6] },
    ],
    replies: {
      great: ['I can see my hands again! Both of them! Also a third, but I think that one was always there.', 'They met. They danced. They named a goat after your agent number.'],
      ok: ['I am mostly solid now. My left ear comes and goes but it was never my favourite.', 'I exist on weekdays. I will take it.'],
      backfire: ['Now my grandparents met each other twice and there are two of my mother. Please help.', 'I have stopped flickering and started strobing.'],
    },
    followUps: ['Re: There are now two of my mother', 'My grandfather is asking for a second dance with me specifically'],
  },
  {
    key: 'duplicate',
    label: 'Duplicated self',
    emoji: '👯',
    keywords: ['merge', 'copy', 'copies', 'number', 'one', 'combine', 'original', 'dedupe'],
    subjects: [
      'There are four of me and we all want the window seat',
      'My duplicate is better at my job than me',
      'I arrived at the meeting before I left for the meeting',
      'Which one of me gets the house?',
    ],
    bodies: [
      'We have formed a committee. The committee has voted to blame you.',
      'The other one of me keeps finishing my sentences. Incorrectly.',
      'I came back five minutes early to save time. Now I have saved too much time and there are extra people.',
    ],
    fixes: [
      { id: 'merge', label: 'Schedule a self-merge (resolve conflicts manually)', hint: 'Please do not keep both versions.', odds: [0.8, 0.15, 0.05] },
      { id: 'number', label: 'Assign each copy a number', hint: 'Copy 3 will want to be Copy 1.', odds: [0.25, 0.6, 0.15] },
      { id: 'share', label: 'Tell them to share', hint: 'Sharing is caring. Sharing is also chaos.', odds: [0.05, 0.25, 0.7] },
      { id: 'adopt', label: 'Suggest they start a band', hint: 'The harmonies would be unbeatable.', odds: [0.2, 0.4, 0.4] },
    ],
    replies: {
      great: ['We are one again. I remember all four lunches. Delicious.', 'Merged cleanly. I kept the good haircut.'],
      ok: ['There are two of us now, down from four. We are taking turns being me.', 'Copy 2 has agreed to live in the attic. Copy 2 seems fine with it.'],
      backfire: ['They shared. Now there are seven of us and one of me is a cat.', 'We merged but I came out sideways.'],
    },
    followUps: ['Ticket from my other self about the same issue', 'Re: Re: There are now seven of me'],
  },
  {
    key: 'dinosaur',
    label: 'Prehistoric visitor',
    emoji: '🦖',
    keywords: ['return', 'cretaceous', 'snack', 'back', 'home', 'portal', 'gently', 'send'],
    subjects: [
      'There is a dinosaur in the lobby and it ate the visitor log',
      'Small raptor followed me home through the portal',
      'A brontosaurus is blocking the departures gate',
      'Dinosaur refuses to leave until it speaks to a manager',
    ],
    bodies: [
      'It is not aggressive. It is just very large and very interested in the vending machine.',
      'It has learned to open doors. It has not learned to close them.',
      'Security tried to scan its badge. It ate security\u2019s badge. Security is fine, emotionally.',
    ],
    fixes: [
      { id: 'return', label: 'Return it to the Cretaceous with a snack voucher', hint: 'Voucher valid for one fern.', odds: [0.85, 0.12, 0.03] },
      { id: 'badge', label: 'Give it a visitor badge', hint: 'It is now technically allowed in.', odds: [0.2, 0.6, 0.2] },
      { id: 'survey', label: 'Ask it to fill in a feedback survey', hint: 'It has no thumbs. It has strong opinions.', odds: [0.05, 0.2, 0.75] },
      { id: 'mascot', label: 'Make it the company mascot', hint: 'Brand alignment: tremendous.', odds: [0.3, 0.35, 0.35] },
    ],
    replies: {
      great: ['It went home. It looked back once. I think it was a thank-you. Or hunger.', 'Lobby clear. The vending machine has been avenged.'],
      ok: ['It has a badge now and is walking around like it owns the place. Which, per the badge, it partly does.', 'It left, but took a chair.'],
      backfire: ['It filled in the survey. Rating: one star, plus the survey kiosk.', 'There are now three dinosaurs. They heard the snacks were good.'],
    },
    followUps: ['The dinosaur brought friends', 'Dinosaur has filed a counter-complaint'],
  },
  {
    key: 'loop',
    label: 'Causal loop',
    emoji: '🔁',
    keywords: ['loop', 'close', 'schedule', 'again', 'give', 'gift', 'origin', 'on time'],
    subjects: [
      'I gave myself this watch and nobody made it',
      'I wrote a hit song I first heard from myself',
      'My future self taught me the recipe I will teach my future self',
      'This ticket is a reply to this ticket',
    ],
    bodies: [
      'The watch has no maker\u2019s mark, no origin and it runs four minutes fast, which is suspicious for an object with no beginning.',
      'Every time I try to find where it started, I end up here, writing this ticket.',
      'It is a very good recipe, but I am worried about the paperwork.',
    ],
    fixes: [
      { id: 'close', label: 'Close the loop: re-gift it on schedule', hint: 'Keep calm and repeat history.', odds: [0.8, 0.15, 0.05] },
      { id: 'wai', label: 'Mark as Working As Intended', hint: 'Technically true of all loops.', odds: [0.25, 0.6, 0.15] },
      { id: 'melt', label: 'Destroy the object', hint: 'Bold. Loops dislike bold.', odds: [0.05, 0.2, 0.75] },
      { id: 'ignore', label: 'Gently suggest not thinking about it', hint: 'The industry-standard remedy.', odds: [0.3, 0.45, 0.25] },
    ],
    replies: {
      great: ['Re-gifted on schedule. The loop hummed and settled like a cat. Thank you, and also thank you earlier.', 'The loop is closed and the watch now runs on time, which feels like a reward.'],
      ok: ['Fine, it is working as intended. I intend to stop asking.', 'I have stopped thinking about it. Mostly. Except right now.'],
      backfire: ['I melted it. It reappeared, warmer. It is now a slightly worse watch with a grudge.', 'The loop now loops twice. I keep reading your reply before you send it.'],
    },
    followUps: ['Re: the watch is back and it is warm', 'I received your reply before I filed the ticket'],
  },
  {
    key: 'butterfly',
    label: 'Butterfly effect',
    emoji: '🦋',
    keywords: ['restore', 'backup', 'rollback', 'revert', 'undo', 'bug', 'step', 'last night'],
    subjects: [
      'I stepped on a bug in 65 million BC and now everyone spells "cat" with a silent Q',
      'I sneezed in 1820 and now Tuesdays are blue',
      'I moved a pebble in the Bronze Age and my cat is a dog',
      'Slight change to history: pigeons now run the post office',
    ],
    bodies: [
      'It is not a big problem but my name tag now reads "Qcat" and I resent it.',
      'Honestly the pigeons are more efficient. But they want dental.',
      'Everyone acts like it was always this way. I am the only one who remembers. It is lonely here.',
    ],
    fixes: [
      { id: 'restore', label: 'Restore from last night\u2019s timeline backup', hint: 'Backups run nightly, in every night at once.', odds: [0.85, 0.12, 0.03] },
      { id: 'dictionary', label: 'Update the dictionary to match', hint: 'If you can\u2019t beat it, standardise it.', odds: [0.25, 0.6, 0.15] },
      { id: 'cancel', label: 'Step on another bug to cancel it out', hint: 'Two wrongs make a timeline.', odds: [0.05, 0.25, 0.7] },
      { id: 'embrace', label: 'Send a coupon for "the new normal"', hint: 'Coupon valid in all realities.', odds: [0.15, 0.5, 0.35] },
    ],
    replies: {
      great: ['Cat is spelled "cat" again! I cried a little, with a normal silent letter count.', 'Restored. My dog is a cat again and is furious about the gap in its memories.'],
      ok: ['The dictionary agrees with me now. Nobody else does, but the dictionary does.', 'The pigeons have agreed to a four-day week. It is an improvement.'],
      backfire: ['I stepped on another bug. Now cats spell themselves.', 'Tuesdays are blue and also loud now.'],
    },
    followUps: ['Re: cats are spelling themselves', 'Pigeons have unionised against your company specifically'],
  },
  {
    key: 'luggage',
    label: 'Temporal lost luggage',
    emoji: '🧳',
    keywords: ['hold', 'desk', 'wait', 'catch up', 'keep', 'safe', 'store', 'arrive'],
    subjects: [
      'My suitcase arrived three days before I booked the trip',
      'My luggage went to the Bronze Age without me',
      'My bag is in the future and it has my good socks',
      'Received someone else\u2019s suitcase from 2210. It is humming.',
    ],
    bodies: [
      'It is my suitcase but it has stickers from places I have not been yet.',
      'The tracking says "in transit (all of it)".',
      'It came with a note in my handwriting saying "don\u2019t open it".',
    ],
    fixes: [
      { id: 'hold', label: 'Hold it at the desk until the customer catches up', hint: 'Patience is the fastest route.', odds: [0.8, 0.15, 0.05] },
      { id: 'ship', label: 'Ship it to the customer\u2019s past self', hint: 'Past you will be confused, but well dressed.', odds: [0.25, 0.55, 0.2] },
      { id: 'open', label: 'Open it to check the contents', hint: 'Note in their own handwriting says don\u2019t.', odds: [0.05, 0.15, 0.8] },
      { id: 'voucher', label: 'Offer a voucher for a future suitcase', hint: 'Voucher arrives before the complaint.', odds: [0.2, 0.5, 0.3] },
    ],
    replies: {
      great: ['I caught up with it! We had a moment. It is a very loyal bag.', 'Collected. The stickers make sense now. What a trip that was going to be.'],
      ok: ['My past self got the bag and wore all the socks. Past me is like that.', 'The voucher arrived. The suitcase arrived. I arrived. Nobody is sure in which order.'],
      backfire: ['You opened it. It contained me, from Thursday. Thursday me is upset.', 'It is humming louder now.'],
    },
    followUps: ['Thursday me would like a word', 'The suitcase is now humming at a frequency only dogs and lawyers can hear'],
  },
  {
    key: 'billing',
    label: 'Billing (prepaid in the future)',
    emoji: '🧾',
    keywords: ['explain', 'prepay', 'prepaid', 'credit', 'refund', 'charge', 'sorry', 'invoice'],
    subjects: [
      'Charged 400 chronocredits for a trip I haven\u2019t decided to take',
      'My invoice is dated the day before I was born',
      'Was billed for a refund',
      'My loyalty points expired 300 years before I joined',
    ],
    bodies: [
      'I wasn\u2019t going to go, but now that I have paid, I feel trapped by my own future.',
      'The invoice is itemised and one of the items is "regret".',
      'Your billing department sent a letter that ends "see you then".',
    ],
    fixes: [
      { id: 'explain', label: 'Explain prepayment determinism, gently', hint: 'Use small words and big sympathy.', odds: [0.75, 0.2, 0.05] },
      { id: 'backdate', label: 'Issue a credit dated before the charge', hint: 'Accounting will feel this in their bones.', odds: [0.35, 0.5, 0.15] },
      { id: 'cancel', label: 'Cancel the customer\u2019s next year', hint: 'Removes the trip. Also the year.', odds: [0.05, 0.15, 0.8] },
      { id: 'points', label: 'Award 1,000 points (expired)', hint: 'Points expire on issue, as is tradition.', odds: [0.15, 0.55, 0.3] },
    ],
    replies: {
      great: ['I understand now. I am going on the trip. I always was. Thank you for the closure.', 'Credit received. My accountant has fainted, but in a happy way.'],
      ok: ['The credit came through, dated last week. I spent it last week. Good for last week.', 'Fine. I\u2019ll go. But I\u2019m not going to enjoy it in advance.'],
      backfire: ['You cancelled next year. My calendar goes from this December straight to the one after. I lost a birthday.', 'Now I\u2019m being billed for the cancellation, in advance.'],
    },
    followUps: ['Where did next year go', 'Billed for a ticket about billing'],
  },
  {
    key: 'spoilers',
    label: 'Future self contact',
    emoji: '📞',
    keywords: ['filter', 'spoiler', 'block', 'mute', 'future', 'boundar', 'voicemail', 'stop'],
    subjects: [
      'My future self keeps leaving voicemails with spoilers',
      'Future me says I make a terrible decision on Thursday but won\u2019t say which',
      'Received a postcard from myself that just says "don\u2019t"',
      'Older me keeps showing up to criticise my posture',
    ],
    bodies: [
      'I know how every show ends. I know who wins the office quiz. I know too much.',
      'They said "you\u2019ll see" and hung up. That is my catchphrase. They stole it from me, eventually.',
      'I asked "don\u2019t what?" and the postcard just got more insistent.',
    ],
    fixes: [
      { id: 'filter', label: 'Enable the Spoiler Filter on their timeline', hint: 'Blocks plot points from 3 days ahead or more.', odds: [0.85, 0.12, 0.03] },
      { id: 'mediate', label: 'Book a mediation between the two selves', hint: 'Bring snacks. Both like the same ones.', odds: [0.35, 0.5, 0.15] },
      { id: 'callback', label: 'Call the future self back', hint: 'They will already know why you\u2019re calling.', odds: [0.05, 0.25, 0.7] },
      { id: 'wait', label: 'Tell them it gets better', hint: 'Unverified. Statistically hopeful.', odds: [0.25, 0.45, 0.3] },
    ],
    replies: {
      great: ['Filter on. My future self\u2019s voicemails are now just them humming. It\u2019s quite nice.', 'Peace and quiet. I don\u2019t know how anything ends. Bliss.'],
      ok: ['Mediation went fine. We agreed to only talk on holidays. Theirs, not mine.', 'They still call but only to say "nice posture". Progress.'],
      backfire: ['You called them back. Now they know I complained. They\u2019re leaving spoilers about YOU.', 'Now there\u2019s a third me, from even further on, and they want to talk to both of us.'],
    },
    followUps: ['Future self is now complaining about the complaint', 'A third me has entered the chat'],
  },
]

export const CATEGORY: Record<Category, CategoryInfo> = Object.fromEntries(CATEGORIES.map((c) => [c.key, c])) as Record<Category, CategoryInfo>

export const UNIVERSAL_MACRO: Fix = {
  id: 'century',
  label: 'Have you tried turning the century off and on again?',
  hint: 'The macro that built this company.',
  odds: [0.3, 0.3, 0.4],
}

const NAMES = [
  'Mildred Quasar', 'Ozric Pellwater', 'Dr. Fenwick Thorne', 'Agnes Twelvetrees', 'Bartholomew Ng-Ostrander', 'Captain Juniper Vale',
  'Ignatius Fob', 'Persephone Glint', 'Tobias Wren III (formerly II)', 'Zelda Hourglass', 'Marguerite Ticktock', 'Ulf the Punctual',
  'Odalys Moreau-Kepler', 'Professor Pim Ashgrove', 'Sir Reginald Futurely', 'Nell Quarternight', 'Basil Everwhen', 'Yusuf Clockwright',
]
const ERAS = [
  '1347 AD', 'Late Cretaceous', 'Next Tuesday', '1999 (the second time)', 'The year 3012', '1888, foggy', 'Bronze Age (late, sorry)',
  '4 minutes ago', 'Heat death of the universe', 'A Thursday that was cancelled', '1066, from a castle', '2210, low orbit', 'Before Tuesday was invented',
]
const AVATARS = ['🧓', '👩‍🚀', '🧙', '🕵️', '👨‍🔬', '🧑‍🎤', '👵', '🤠', '🧛', '🤖', '👸', '🧑‍🌾', '🧑‍✈️', '🦸']

export const pick = <T,>(arr: readonly T[], rand: () => number = Math.random): T => arr[Math.floor(rand() * arr.length)]

export function rollOutcome(odds: Odds, rand: () => number = Math.random): Outcome {
  const r = rand() * (odds[0] + odds[1] + odds[2])
  if (r < odds[0]) return 'great'
  if (r < odds[0] + odds[1]) return 'ok'
  return 'backfire'
}

/** Odds for a free-text reply, from keywords in the ticket's category and basic manners. */
export function scoreCustom(text: string, cat: CategoryInfo): Odds {
  const t = text.toLowerCase()
  const words = t.split(/\s+/).filter(Boolean).length
  if (words < 4) return [0.08, 0.37, 0.55]
  const hits = cat.keywords.filter((k) => t.includes(k)).length
  const polite = /(sorry|apolog|thank|please|appreciate)/.test(t) ? 1 : 0
  const great = Math.min(0.85, 0.2 + hits * 0.22 + polite * 0.12)
  const backfire = Math.max(0.04, 0.32 - hits * 0.1 - polite * 0.06)
  return [great, Math.max(0, 1 - great - backfire), backfire]
}

export function customReplyFor(outcome: Outcome, text: string, cat: CategoryInfo, rand: () => number = Math.random): string {
  const words = text.split(/\s+/).filter(Boolean).length
  if (words < 4 && outcome !== 'great') return pick(['I read your reply in 1987. It was short then too.', 'That\u2019s it? I travelled six centuries for four words?'], rand)
  return pick(cat.replies[outcome], rand)
}

let serial = 9999
/** Ticket numbers count down. Nobody knows what happens at zero. */
export function nextTicketId(): string {
  const n = serial
  serial = serial <= 1 ? 9999 : serial - 1
  return `PDX-${String(n).padStart(4, '0')}`
}

export function makeTicket(now: number, rand: () => number = Math.random, override?: Partial<Pick<Ticket, 'category' | 'subject' | 'severity' | 'customer'>>): Ticket {
  const cat = override?.category ? CATEGORY[override.category] : pick(CATEGORIES, rand)
  const sevRoll = rand()
  const severity: Severity = override?.severity ?? (sevRoll < 0.15 ? 1 : sevRoll < 0.45 ? 2 : sevRoll < 0.8 ? 3 : 4)
  const customer = override?.customer ?? { name: pick(NAMES, rand), era: pick(ERAS, rand), avatar: cat.key === 'dinosaur' && rand() < 0.3 ? '🦕' : pick(AVATARS, rand) }
  return {
    id: nextTicketId(),
    category: cat.key,
    severity,
    subject: override?.subject ?? pick(cat.subjects, rand),
    customer,
    createdAt: now,
    sla: SLA_BY_SEVERITY[severity],
    messages: [{ from: 'customer', text: pick(cat.bodies, rand), at: now }],
    status: 'open',
    attempts: 0,
    x: 0.04 + rand() * 0.58,
    dir: rand() < 0.5 ? 1 : -1,
    len: 0.08 + rand() * 0.12,
  }
}

/** How frayed a ticket's branch is: 0 fresh, 1 at the SLA, up to 2 well past it. */
export function fray(t: Ticket, now: number): number {
  return Math.max(0, Math.min(2, (now - t.createdAt) / 1000 / t.sla))
}

/** Stability lost per second for one open ticket. */
export function decayPerSecond(t: Ticket, now: number): number {
  const overdue = (now - t.createdAt) / 1000 > t.sla
  return 0.11 * SEVERITY_WEIGHT[t.severity] * (overdue ? 2.2 : 1)
}

export const STABILITY_DELTA: Record<Outcome, number> = { great: 12, ok: 5, backfire: -7 }
export const CSAT: Record<Outcome, number> = { great: 5, ok: 3, backfire: 1 }

export function formatSla(seconds: number): string {
  const s = Math.round(Math.abs(seconds))
  return `${seconds < 0 ? '-' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function futureSelfReview(stability: number, great: number, backfires: number, collapsed: boolean): string {
  if (collapsed) return 'I remember this shift. We don\u2019t talk about this shift. Please read the manual, which I will write because of this shift.'
  if (great >= 10 && stability > 60) return 'You were incredible. I know because I am you, and I still bring this shift up at parties.'
  if (backfires > great) return 'You made things more interesting. That is not a compliment, but I have framed it anyway.'
  if (stability > 50) return 'Solid work. The timeline held, mostly. I have only one extra elbow because of it.'
  return 'The timeline survived. So did you, technically. See you in 40 years, bring snacks.'
}
