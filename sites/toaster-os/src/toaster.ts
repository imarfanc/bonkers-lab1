// Toaster OS kernel: the bits of the toaster that are pure maths and jokes.

export type BreadId = 'white' | 'sourdough' | 'rye' | 'bagel' | 'waffle' | 'pastry' | 'crouton'

export interface Bread { id: BreadId; name: string; emoji: string; speed: number; base: string; note: string }

export const BREADS: Bread[] = [
  { id: 'white', name: 'Classic White', emoji: '🍞', speed: 1, base: '#f6e3b8', note: 'The default slice. Ships with the OS.' },
  { id: 'sourdough', name: 'Sourdough', emoji: '🥖', speed: 0.85, base: '#efd6a4', note: 'Has a starter older than this operating system.' },
  { id: 'rye', name: 'Dark Rye', emoji: '🟫', speed: 0.9, base: '#b98a5a', note: 'Already looks burnt. Hard to judge. Good luck.' },
  { id: 'bagel', name: 'Bagel', emoji: '🥯', speed: 0.8, base: '#e7c48c', note: 'Needs Bagel Mode or it gets upset.' },
  { id: 'waffle', name: 'Frozen Waffle', emoji: '🧇', speed: 0.6, base: '#f1d48a', note: 'Starts at −18 °C. Emotionally, too.' },
  { id: 'pastry', name: 'Frosted Rectangle', emoji: '🟪', speed: 1.35, base: '#f3c6d8', note: 'Sugar burns fast. The filling is the temperature of the sun.' },
  { id: 'crouton', name: 'One Crouton', emoji: '🧈', speed: 2.4, base: '#e9c27c', note: 'Why. It is already toast. It is toast squared.' },
]

export const breadById = (id: BreadId) => BREADS.find((b) => b.id === id) ?? BREADS[0]

/** Browning level 11 never pops by itself. That is the point of 11. */
export const targetFor = (level: number) => (level >= 11 ? Infinity : 10 + level * 11)

/** Doneness points gained per second. */
export const ratePerSecond = (voltage: number, bread: Bread, bagelMode: boolean) =>
  6.5 * (voltage / 120) * bread.speed * (bagelMode ? 0.85 : 1)

export interface Grade { label: string; emoji: string; verdict: string; score: number }

export function grade(doneness: number): Grade {
  if (doneness < 18) return { label: 'Warm Bread', emoji: '😐', score: 1, verdict: 'This is bread that has been near a toaster. That is all.' }
  if (doneness < 40) return { label: 'Pale', emoji: '🥱', score: 2, verdict: 'Shy. Lightly tanned. Could have committed more.' }
  if (doneness < 58) return { label: 'Lightly Golden', emoji: '🙂', score: 4, verdict: 'Respectable. Your grandmother would nod.' }
  if (doneness < 78) return { label: 'GOLDEN', emoji: '🤩', score: 5, verdict: 'Perfect toast. Frame it. Do not eat it. Fine, eat it.' }
  if (doneness < 96) return { label: 'Well Done', emoji: '😬', score: 3, verdict: 'Crunchy. Assertive. Has opinions about butter.' }
  if (doneness < 125) return { label: 'Charcoal', emoji: '💀', score: 1, verdict: 'Technically a fuel source now.' }
  return { label: 'Carbon', emoji: '🪨', score: 0, verdict: 'Geologists have been notified. Under pressure this becomes a diamond.' }
}

const STOPS: [number, [number, number, number]][] = [
  [0, [0, 0, 0]], // replaced by the bread's own colour
  [40, [233, 194, 122]],
  [66, [201, 138, 61]],
  [92, [128, 78, 36]],
  [118, [56, 34, 18]],
  [145, [18, 14, 12]],
]

const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** The colour of the bread at a given doneness. */
export function toastColor(doneness: number, base: string): string {
  const stops = STOPS.map(([d, c], i) => [d, i === 0 ? hexToRgb(base) : c] as const)
  const d = Math.max(0, Math.min(145, doneness))
  for (let i = 1; i < stops.length; i++) {
    const [d1, c1] = stops[i]
    const [d0, c0] = stops[i - 1]
    if (d <= d1) {
      const t = (d - d0) / (d1 - d0)
      const mix = c0.map((v, k) => Math.round(v + (c1[k] - v) * t))
      return `rgb(${mix[0]}, ${mix[1]}, ${mix[2]})`
    }
  }
  return 'rgb(18, 14, 12)'
}

/** Smoke made per second of toasting at a given doneness. */
export const smokePerSecond = (doneness: number) => (doneness > 92 ? 2.5 + (doneness - 92) * 0.16 : 0)

// ---------------------------------------------------------------- file system

export type FolderId = 'desktop' | 'tray' | 'slot1' | 'slot2' | 'toasted' | 'system' | 'compost'

export interface Folder { id: FolderId; name: string; icon: string; path: string }

export const FOLDERS: Folder[] = [
  { id: 'desktop', name: 'Desktop', icon: '🖥️', path: 'C:\\DESKTOP' },
  { id: 'tray', name: 'Crumb Tray', icon: '🗄️', path: 'C:\\CRUMB TRAY' },
  { id: 'slot1', name: 'Slot 1', icon: '🔲', path: 'C:\\SLOTS\\SLOT 1' },
  { id: 'slot2', name: 'Slot 2', icon: '🔲', path: 'C:\\SLOTS\\SLOT 2' },
  { id: 'toasted', name: 'Toasted', icon: '🔥', path: 'C:\\TOASTED' },
  { id: 'system', name: 'System Crumbs', icon: '⚙️', path: 'C:\\SYSTEM CRUMBS' },
  { id: 'compost', name: 'Compost Bin', icon: '🪱', path: 'C:\\COMPOST' },
]

export interface CrumbFile { id: string; name: string; folder: FolderId; size: number; content: string; icon: string; locked?: boolean }

export const INITIAL_FILES: CrumbFile[] = [
  { id: 'f1', name: 'crumb_0001.crm', folder: 'tray', size: 1, icon: '🟤', content: 'A crumb from 2019. It has seen things.' },
  { id: 'f2', name: 'crumb_0002.crm', folder: 'tray', size: 1, icon: '🟤', content: 'Sesame seed. Not technically a crumb. Lives here anyway. Pays no rent.' },
  { id: 'f3', name: 'raisin.mystery', folder: 'tray', size: 3, icon: '🫐', content: 'Nobody has ever toasted raisin bread in this toaster.\nNobody can explain the raisin.\nDo not open the raisin.' },
  { id: 'f4', name: 'fork_incident.log', folder: 'tray', size: 4, icon: '📄', content: '[ERROR] Foreign object (FORK) detected in Slot 2.\n[ERROR] User attempted to retrieve toast with FORK.\n[INFO] User is fine. User has learned.\n[INFO] Toaster has also learned. Toaster will never forget.' },
  { id: 'f5', name: 'README.txt', folder: 'slot1', size: 2, icon: '📄', content: 'Welcome to Slot 1.\n\nSlot 1 is the favourite. Everyone knows it. Slot 2 knows it.\nPlease insert bread with the crust facing whichever way you like. We are not your parents.' },
  { id: 'f6', name: 'lint.tmp', folder: 'slot2', size: 1, icon: '🧶', content: 'Slot 2 contains only lint and resentment. It is getting better at hiding the resentment.' },
  { id: 'f7', name: 'feelings.txt', folder: 'slot2', size: 2, icon: '📄', content: 'Dear Diary,\nThey used Slot 1 again today.\nI am heating up anyway. I always heat up anyway.\n— Slot 2' },
  { id: 'f8', name: 'heating_element.sys', folder: 'system', size: 64, icon: '🔥', locked: true, content: 'Do not edit. The heating element is load-bearing.\n\nNICHROME=1\nGLOW=ORANGE\nOPINION_OF_FROZEN_WAFFLES=LOW' },
  { id: 'f9', name: 'gravity.cfg', folder: 'system', size: 8, icon: '🍎', locked: true, content: 'BUTTER_SIDE=DOWN\n; This is not a bug. This is physics. Ticket closed as WONTFIX.' },
  { id: 'f10', name: 'spring.drv', folder: 'system', size: 12, icon: '🌀', locked: true, content: 'Pop-up spring driver v1.0\nTension: yes\nEnthusiasm: configurable in Browning Settings\nKnown issue: sometimes the lever just... stays down.' },
  { id: 'f11', name: 'autoexec.bread', folder: 'system', size: 2, icon: '⚙️', content: 'LOAD CRUMBD\nLOAD LEVER_DAEMON\nSET MOOD=WARM\nECHO Good morning.' },
  { id: 'f12', name: 'old_bagel.bgl', folder: 'compost', size: 6, icon: '🥯', content: 'Toasted on both sides without Bagel Mode. A tragedy. A cautionary tale. A hockey puck.' },
]

export function newToastFile(n: number, breadName: string, doneness: number, folder: FolderId = 'toasted'): CrumbFile {
  const g = grade(doneness)
  const id = `toast-${n}-${Date.now()}`
  return {
    id,
    name: `toast_${String(n).padStart(3, '0')}.brd`,
    folder,
    size: Math.round(8 + doneness / 4),
    icon: g.score >= 4 ? '🍞' : g.score <= 1 ? '⬛' : '🟫',
    content: `TOAST REPORT #${n}\n================\nBread: ${breadName}\nDoneness: ${doneness.toFixed(1)} toastons\nGrade: ${g.label} ${g.emoji}\n\n${g.verdict}\n\nThis file is ${g.score >= 4 ? 'still warm' : g.score <= 1 ? 'slightly on fire' : 'room temperature'}.`,
  }
}

export const BOOT_LINES = [
  'TOAST-BIOS v4.50 (C) Crumbworks Heating Systems',
  'Checking nichrome............ OK',
  'Detecting slots.............. 2 found (1 favourite)',
  'Crumb tray................... 87% full (as always)',
  'Testing lever................ down ... up ... OK',
  'Loading SPRING.DRV........... boing',
  'Mounting C:\\CRUMB TRAY....... OK',
  'Calibrating Butter Side Down.. confirmed',
  'Fork detector................ ARMED',
  'Starting Toaster OS 2-Slice Edition...',
]
