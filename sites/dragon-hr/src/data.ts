// Ember & Talon Holdings: company data for the LairNet HR portal. All dragons are fictional and most are tax-exempt.

export const ME = {
  name: 'Ignatia Cinderwing',
  title: 'Senior Hoard Analyst',
  division: 'Mountain Division, Floor -3 (Magma Level)',
  id: 'WYRM-0451',
  wingspan: '22 m',
  started: 'The Third Age, a Tuesday',
  manager: 'Bramblescorch',
}

export type LeaveType = 'hibernation' | 'molting' | 'clutch' | 'sabbatical' | 'bereavement' | 'goldnap'

export interface LeaveKind {
  key: LeaveType
  label: string
  unit: 'days' | 'years'
  blurb: string
}

export const LEAVE_KINDS: LeaveKind[] = [
  { key: 'hibernation', label: 'Hibernation', unit: 'years', blurb: 'Statutory long sleep. Please clear your inbox, or set it on fire.' },
  { key: 'molting', label: 'Molting leave', unit: 'days', blurb: 'For shedding. Do not shed in the break room, Kevin.' },
  { key: 'clutch', label: 'Clutch-sitting (egg leave)', unit: 'days', blurb: 'Paid leave to sit on eggs. Both parents may apply. Eggs may not.' },
  { key: 'sabbatical', label: 'Volcanic sabbatical', unit: 'years', blurb: 'Time off to "find yourself" inside an active volcano.' },
  { key: 'bereavement', label: 'Hoard bereavement', unit: 'days', blurb: 'For the loss of a beloved coin, goblet or slightly rusty crown.' },
  { key: 'goldnap', label: 'Wellness day (lying on gold)', unit: 'days', blurb: 'Clinically shown to reduce stress by 4 scales.' },
]

/** Balances in days. Dragons accrue leave slowly but live a very long time. */
export const START_BALANCES: Record<LeaveType, number> = {
  hibernation: 212 * 365,
  molting: 14,
  clutch: 400,
  sabbatical: 10 * 365,
  bereavement: 5,
  goldnap: 3,
}

export const COVER_OPTIONS = ['Bramblescorch (manager)', 'Smoulder from Accounts', 'The intern (a newt)', 'Nobody. Let the knights take it.', 'A very convincing pile of rocks']

export const START_SEASONS = ['Next new moon', 'First frost', 'After the harvest festival', 'When the knights stop coming', 'Right now, I am already yawning']

export type Incident = 'slaying' | 'poking' | 'singing' | 'rescue' | 'horse' | 'selfie'

export const INCIDENTS: { key: Incident; label: string }[] = [
  { key: 'slaying', label: 'Attempted slaying (full)' },
  { key: 'poking', label: 'Poking with a lance' },
  { key: 'singing', label: 'Singing ballads outside the cave at 3am' },
  { key: 'rescue', label: '"Rescued" a guest I was having tea with' },
  { key: 'horse', label: 'Horse left droppings on the hoard' },
  { key: 'selfie', label: 'Took a portrait for his tavern wall' },
]

export type Outcome = 'warning' | 'mediation' | 'roast' | 'eat'

export const OUTCOMES: { key: Outcome; label: string }[] = [
  { key: 'warning', label: 'Formal written warning (on asbestos)' },
  { key: 'mediation', label: 'Mediation over tea' },
  { key: 'roast', label: 'A light roasting (verbal)' },
  { key: 'eat', label: 'Eat him (needs Form 9-D)' },
]

export type Competency = 'hoarding' | 'menace' | 'fireSafety' | 'riddles' | 'teamwork'

export const COMPETENCIES: { key: Competency; label: string; hint: string; manager: number }[] = [
  { key: 'hoarding', label: 'Hoarding', hint: 'Acquiring and sitting on shiny things', manager: 5 },
  { key: 'menace', label: 'Menace', hint: 'Looming, glaring, dramatic wing-spreading', manager: 5 },
  { key: 'fireSafety', label: 'Fire safety compliance', hint: 'Breathing fire only in designated zones', manager: 3 },
  { key: 'riddles', label: 'Riddle proficiency', hint: 'Speaking only in riddles to visitors', manager: 4 },
  { key: 'teamwork', label: 'Teamwork', hint: 'Sharing the cave. Not eating colleagues.', manager: 4 },
]

export interface OrgNode {
  id: string
  name: string
  title: string
  emoji: string
  color: string
  fact: string
  children?: OrgNode[]
}

export const ORG: OrgNode = {
  id: 'elder',
  name: 'The Elder Wyrm',
  title: 'Chief Executive Overlord',
  emoji: '🐲',
  color: '#b91c1c',
  fact: 'Has not left the boardroom in 400 years. The boardroom was built around them.',
  children: [
    {
      id: 'goldbelly',
      name: 'Goldbelly the Vast',
      title: 'Chief Financial Hoarder',
      emoji: '💰',
      color: '#ca8a04',
      fact: 'Counts the hoard every morning. Has never reached the end.',
      children: [
        { id: 'smoulder', name: 'Smoulder', title: 'Accounts Payable (in gold only)', emoji: '🧾', color: '#a16207', fact: 'Pays every invoice by melting it.' },
        { id: 'me', name: 'Ignatia Cinderwing', title: 'Senior Hoard Analyst (you)', emoji: '🐉', color: '#dc2626', fact: 'You. Yes, you. Your coffee is getting cold, which is impossible near you.' },
      ],
    },
    {
      id: 'ashmaw',
      name: 'Ashmaw',
      title: 'Chief Operations Inferno',
      emoji: '🌋',
      color: '#ea580c',
      fact: 'Runs the volcano. The volcano runs late.',
      children: [
        { id: 'bramble', name: 'Bramblescorch', title: 'Middle Manager (wyvern)', emoji: '🦎', color: '#65a30d', fact: 'Technically a wyvern. Do not mention the arms.' },
        { id: 'newt', name: 'Gerald', title: 'Intern (a newt)', emoji: '🦎', color: '#16a34a', fact: 'Says he will "grow into the role". He will not.' },
      ],
    },
    {
      id: 'mildred',
      name: 'Mildred Scalebright',
      title: 'Chief Dragon Resources Officer',
      emoji: '📋',
      color: '#7c3aed',
      fact: 'Wrote the policy on eating knights. It is 900 pages and mostly the word "no".',
      children: [
        { id: 'legal', name: 'Pyrrhus & Pyrrhus', title: 'Legal (two dragons, one desk)', emoji: '⚖️', color: '#6d28d9', fact: 'Both lawyers. Both hungry. Billable by the sheep.' },
        { id: 'safety', name: 'Damp Doris', title: 'Fire Warden', emoji: '🧯', color: '#0891b2', fact: 'The only dragon who cannot breathe fire. Takes the job very seriously.' },
      ],
    },
  ],
}

export const ANNOUNCEMENTS = [
  { when: 'Today', title: 'Cafeteria: Sheep Tuesday is now Sheep Every Day', body: 'Due to popular demand and a clerical error.' },
  { when: 'Yesterday', title: 'Reminder: the sprinklers are decorative', body: 'Please stop trying to set them off. Doris is upset.' },
  { when: 'This moon', title: 'Open enrolment for Hoard Retirement Plan', body: 'Ember & Talon now matches half your plunder, up to 1,000 gp a year.' },
  { when: 'Last moon', title: 'New policy: no hoarding in shared caves', body: 'If it is shiny and not yours, put it back. Yes, the stapler too.' },
  { when: 'Ages ago', title: 'Welcome to LairNet 2.0', body: 'Now with 40% fewer scrolls and a dark mode (it was always dark).' },
]

export const KNIGHT_CASES = [
  { key: 'c1', knight: 'Sir Reginald Tinpot', incident: 'Poking with a lance', status: 'Under review', heat: 6 },
  { key: 'c2', knight: 'Dame Gwendolyn of Elsewhere', incident: 'Singing ballads at 3am', status: 'Upheld', heat: 8 },
  { key: 'c3', knight: 'Sir Barnaby Fairly-Brave', incident: 'Took a portrait for his tavern wall', status: 'Mediation', heat: 3 },
]
