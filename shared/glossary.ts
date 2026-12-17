// The one list of names used in this repo. The Classic dashboard shows it, and
// `npm run glossary` writes the same list to GLOSSARY.md.
// Site and dashboard-version entries come from shared/sites.ts, so a new site only needs adding there
// (plus its own terms in SITE_TERMS below).
import { DASHBOARDS, SITES } from './sites.ts'

export interface GlossaryTerm {
  term: string
  kind: 'Structure' | 'Site' | 'Dashboard version' | 'Publishing' | 'Inside a site'
  meaning: string
  where?: string
}

export const LIVE_URL = 'https://imarfanc.github.io/bonkers-lab1/'
export const REPO_URL = 'https://github.com/imarfanc/bonkers-lab1'

const STRUCTURE: GlossaryTerm[] = [
  { term: 'Bonkers Lab', kind: 'Structure', meaning: 'The whole collection: this repo, its dashboards and every site in it.' },
  { term: 'Dashboard', kind: 'Structure', meaning: 'A home page that links to every site. There are six versions; the Classic one is the main page.', where: 'index.html, src/dashboard/, dashboards/' },
  { term: 'Dashboard switcher', kind: 'Structure', meaning: 'The dark bar at the bottom of every dashboard version that jumps between versions.', where: 'shared/DashboardSwitcher.tsx' },
  { term: 'Site', kind: 'Structure', meaning: 'One self-contained bonkers project with its own page and its own look. Sites share nothing with each other.', where: 'sites/<site-name>/' },
  { term: 'Site number', kind: 'Structure', meaning: 'Each site\'s place in the lab, from Site 1 (Pocket Universe) up. Handy for saying "change Site 7".' },
  { term: 'sites folder', kind: 'Structure', meaning: 'The folder that holds every site, one subfolder each. A new site goes here.', where: 'sites/' },
  { term: 'dashboards folder', kind: 'Structure', meaning: 'The folder that holds the five other dashboard versions, one subfolder each.', where: 'dashboards/' },
  { term: 'shared folder', kind: 'Structure', meaning: 'Code used by more than one page: the site list, the dashboard switcher and this glossary.', where: 'shared/' },
  { term: 'Site list', kind: 'Structure', meaning: 'The one list of every site and dashboard version. Every dashboard reads it, so a site added there shows up everywhere.', where: 'shared/sites.ts' },
]

const PUBLISHING: GlossaryTerm[] = [
  { term: 'Repo', kind: 'Publishing', meaning: 'imarfanc/bonkers-lab1 on GitHub, the home of the Bonkers Lab. It started out as pocket-universe-ops and was later called bonkers-lab.', where: REPO_URL },
  { term: 'Live site', kind: 'Publishing', meaning: 'The published Bonkers Lab on GitHub Pages. The Classic dashboard is at its root, sites are under /sites/ and the other dashboards under /dashboards/.', where: LIVE_URL },
  { term: 'Deploy workflow', kind: 'Publishing', meaning: 'The GitHub Actions job that type-checks, builds and publishes the live site on every push to main.', where: '.github/workflows/deploy.yml' },
]

// Words used inside each site, keyed by the site's slug.
const SITE_TERMS: Record<string, [string, string][]> = {
  'pocket-universe': [
    ['Change request', 'How you change gravity, dark energy, the speed of time or cosmic friction. It goes through committee review and can be escalated to the Void.'],
  ],
  'sole-mates': [
    ['Pair potential', 'The 0 to 100 score for how well your sock matches another, from color, pattern, length and holes.'],
    ['The Dryer', 'The villain. It takes socks out of the deck now and then.'],
  ],
  'toaster-os': [
    ['Toaston', 'The unit of doneness; golden toast is 58 to 78 toastons.'],
    ['Crumb Tray', 'The toaster\'s storage drive; it holds 400 crumbs and is always nearly full.'],
    ['Bagel Mode', 'A setting that toasts only the cut side, the way bagels prefer.'],
  ],
  'pigeon-exchange': [
    ['Imaginary seeds', 'The pretend currency on the exchange; you start with 10,000 and none of it is real.'],
    ['COO-rcuit breaker', 'An automatic halt that stops trading in an asset for 15 ticks after it moves 16% or more within 10 ticks.'],
    ['Pigeon tax', 'The flat 1-seed fee charged on every trade.'],
  ],
  'kitchen-orchestra': [
    ['Stirs per minute', 'The tempo, shown as stirs per minute instead of beats per minute.'],
    ['Raid the pantry', 'The button that fills the grid with a random loop that still sounds like a loop.'],
    ['The pass', 'The panel where you ring the bell to get the head chef\'s written review of your loop.'],
  ],
  'dragon-hr': [
    ['Council\'s Desk', 'The approvals page where each form goes through four stages and gets a dragon\'s ruling.'],
    ['Gold pieces', 'The made-up currency of the hoard retirement plan; not real money.'],
    ['Form 9-D', 'The form you would need to eat a knight; every request to eat one is denied.'],
  ],
  'moon-estate': [
    ['Standard wheel', 'The price unit: one 20 kg wheel of cheddar, which the calculator converts into other cheeses.'],
    ['Far side', 'The half of the Moon that never faces Earth, so listings there have no Earth view.'],
    ['Viewing phase', 'The Moon phase you pick for a property viewing, which changes how much of the house is lit.'],
  ],
  'plant-chat': [
    ['Ideal band', 'The striped range on each plant\'s meter where that need is just right; going under or over it hurts the plant.'],
    ['Left on read', 'When a sulking plant reads your message and doesn\'t reply.'],
    ['Plant parent rating', 'Your score from the plants\' average health, from Certified Green Thumb down to Under Investigation.'],
  ],
  'paradox-desk': [
    ['Timeline stability', 'The 0 to 100% meter that open tickets drain and solved tickets refill; at zero the shift ends.'],
    ['Backwards SLA', 'Each ticket\'s countdown, which runs anticlockwise and reads "until it was due".'],
    ['Tier ∞', 'Escalating a ticket to your future self, who either fixes it or sends it back as a "Re: Re:" ticket.'],
  ],
  'form-bureau': [
    ['Form 27-B', 'The three-page application for permission to apply for a stamp, completed in triplicate.'],
    ['Window 4 (of 3)', 'The counter where clerks reject your form for silly reasons until it is approved.'],
    ['OVERRULED stamp', 'The only way to cancel a DENIED stamp on a copy.'],
  ],
  'cloud-sommelier': [
    ['Pretension', 'A slider from Honest to Has a podcast that sets how flowery the tasting notes are.'],
    ['Cellar', 'Your gallery of saved clouds, each kept as a small painting with its notes and your rating.'],
    ['Drizzle risk', 'The chance a cloud rains on you, worked out from its density, flatness and height.'],
  ],
  'haunted-elevator': [
    ['Ectoplasm', 'The score, earned for each ghost delivered, with more if they arrive with patience left.'],
    ['Bulbs', 'Your five lives; each ghost who runs out of patience blows one.'],
    ['Possessed panel', 'From shift 3, when a ghost fails, the floor buttons swap places for six seconds.'],
  ],
}

const SITE_ENTRIES: GlossaryTerm[] = SITES.map((s) => ({
  term: s.name,
  kind: 'Site',
  meaning: `Site ${s.number}: ${s.tagline}. ${s.pitch}`,
  where: `sites/${s.slug}/`,
}))

const DASHBOARD_ENTRIES: GlossaryTerm[] = DASHBOARDS.map((d) => ({
  term: `${d.name} dashboard`,
  kind: 'Dashboard version',
  meaning: d.description,
  where: d.slug === 'classic' ? 'index.html, src/dashboard/' : `dashboards/${d.slug}/`,
}))

const INSIDE: GlossaryTerm[] = SITES.flatMap((s) =>
  (SITE_TERMS[s.slug] ?? []).map(([term, meaning]) => ({ term, kind: 'Inside a site' as const, meaning: `In ${s.name}: ${meaning}` })),
)

export const GLOSSARY: GlossaryTerm[] = [...STRUCTURE, ...SITE_ENTRIES, ...DASHBOARD_ENTRIES, ...PUBLISHING, ...INSIDE]
