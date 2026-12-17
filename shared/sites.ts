// The one list of sites in the Bonkers Lab. Every dashboard version reads it,
// and the glossary gets one entry per site from it.

export interface SiteEntry {
  /** Folder name under sites/ and the last part of its address. */
  slug: string
  /** Short name used everywhere, including the glossary. */
  name: string
  /** Position in the lab, starting at 1. */
  number: number
  /** One line under the name. */
  tagline: string
  /** Two sentences on what you do there. */
  pitch: string
  emoji: string
  /** Two colors that suit the site, used by dashboards for cards and posters. */
  colors: [string, string]
  tags: string[]
}

export const SITES: SiteEntry[] = [
  { number: 1, slug: 'pocket-universe', name: 'Pocket Universe', emoji: '🌌', colors: ['#05060d', '#7c3aed'], tagline: 'Pocket Universe Ops Console', tags: ['gravity simulation', 'canvas', 'dark theme'],
    pitch: 'A very serious enterprise dashboard for running a very small universe. Seed nebulae, approve changes to gravity, and handle complaints from civilizations.' },
  { number: 2, slug: 'sole-mates', name: 'Sole Mates', emoji: '🧦', colors: ['#ffe5ec', '#ef476f'], tagline: 'A dating app for odd socks', tags: ['swipe cards', 'generated SVG', 'chat'],
    pitch: 'Swipe on generated socks, find your pair, chat about the dryer, and try not to get taken by the Dryer yourself.' },
  { number: 3, slug: 'toaster-os', name: 'Toaster OS', emoji: '🍞', colors: ['#f4e1c1', '#b5651d'], tagline: 'The operating system for one toaster', tags: ['fake desktop', 'draggable windows', 'retro'],
    pitch: 'Boot a desktop that runs on a toaster. Open windows, browse Crumb Explorer, tune the browning settings and try not to set off the smoke alarm.' },
  { number: 4, slug: 'pigeon-exchange', name: 'Pigeon Exchange', emoji: '🐦', colors: ['#0b1220', '#22c55e'], tagline: 'Futures trading for city pigeons', tags: ['trading terminal', 'live charts', 'made-up money'],
    pitch: 'A trading terminal where the only assets are pigeons and breadcrumbs. Prices move on park gossip, and every trade is in imaginary seeds.' },
  { number: 5, slug: 'kitchen-orchestra', name: 'Kitchen Orchestra', emoji: '🥄', colors: ['#fff7ed', '#ea580c'], tagline: 'A step sequencer of kitchen sounds', tags: ['music sequencer', 'Web Audio', 'synth'],
    pitch: 'Compose loops with a pot, a kettle, a blender and a very tired fridge. Every sound is made live in your browser.' },
  { number: 6, slug: 'dragon-hr', name: 'Dragon HR', emoji: '🐉', colors: ['#1f0a0a', '#dc2626'], tagline: 'Self-service HR for dragons', tags: ['HR portal', 'forms', 'tables'],
    pitch: 'Request hibernation leave, check your hoard retirement plan and file a complaint about a knight. Every form is reviewed by a dragon.' },
  { number: 7, slug: 'moon-estate', name: 'Moon Estate', emoji: '🌕', colors: ['#111827', '#e5e7eb'], tagline: 'Luxury property on the Moon', tags: ['property listings', 'SVG map', 'calculator'],
    pitch: 'Browse crater-side homes on a map of the Moon, compare listings and work out a mortgage paid in cheese.' },
  { number: 8, slug: 'plant-chat', name: 'Plant Chat', emoji: '🪴', colors: ['#ecfdf5', '#059669'], tagline: 'Your houseplants, in a group chat', tags: ['messaging app', 'care sliders', 'passive-aggressive'],
    pitch: 'Your houseplants text you about light, water and each other. Look after them well and the group chat gets nicer.' },
  { number: 9, slug: 'paradox-desk', name: 'Paradox Desk', emoji: '⏳', colors: ['#0f172a', '#38bdf8'], tagline: 'Customer support for time travelers', tags: ['ticket queue', 'timeline graph', 'support desk'],
    pitch: 'Work the help desk for a time travel company. Close tickets about grandfather paradoxes before the timeline frays.' },
  { number: 10, slug: 'form-bureau', name: 'Form Bureau', emoji: '🗂️', colors: ['#f5f5dc', '#4b5563'], tagline: 'The Ministry of Unnecessary Paperwork', tags: ['multi-step forms', 'rubber stamps', 'queue'],
    pitch: 'Take a number, fill in Form 27-B in triplicate and collect enough stamps to be allowed to apply for a stamp.' },
  { number: 11, slug: 'cloud-sommelier', name: 'Cloud Sommelier', emoji: '☁️', colors: ['#e0f2fe', '#0284c7'], tagline: 'Tasting notes for clouds', tags: ['generative art', 'canvas', 'ratings'],
    pitch: 'A sommelier describes generated clouds as they drift past. Rate the vintage, swirl the sky and build your cellar.' },
  { number: 12, slug: 'haunted-elevator', name: 'Haunted Elevator', emoji: '🛗', colors: ['#18181b', '#a3e635'], tagline: 'A lift that serves the afterlife', tags: ['button panel', 'game', 'spooky'],
    pitch: 'Run an elevator for ghosts who want odd floors. Deliver each passenger before the lights flicker out.' },
]

export interface DashboardVersion {
  /** Folder name under dashboards/, or 'classic' for the main page. */
  slug: string
  name: string
  description: string
}

// The main page is Classic. The other five live in dashboards/<slug>/.
export const DASHBOARDS: DashboardVersion[] = [
  { slug: 'classic', name: 'Classic', description: 'The main page: site cards and the full glossary.' },
  { slug: 'arcade', name: 'Arcade', description: 'A neon arcade game select screen. Pick a site like a character.' },
  { slug: 'terminal', name: 'Terminal', description: 'A command line. Type ls, open and help to get around.' },
  { slug: 'subway', name: 'Subway', description: 'A transit map where every site is a station.' },
  { slug: 'gazette', name: 'Gazette', description: 'A newspaper front page with a story for every site.' },
  { slug: 'museum', name: 'Museum', description: 'A gallery wall of framed posters, one per site.' },
]

/**
 * Link helpers. Pass where the current page lives: 'root' for the main page,
 * 'dashboard' for a page in dashboards/<slug>/.
 */
export type From = 'root' | 'dashboard'
const up = (from: From) => (from === 'root' ? '' : '../../')
export const siteHref = (from: From, slug: string) => `${up(from)}sites/${slug}/`
export const dashboardHref = (from: From, slug: string) => (slug === 'classic' ? up(from) || './' : `${up(from)}dashboards/${slug}/`)
