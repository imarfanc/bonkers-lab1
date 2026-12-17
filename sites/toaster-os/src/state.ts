// The toaster's state machine. One reducer, so every app sees the same toast.
import { createContext, useContext, type Dispatch } from 'react'
import {
  INITIAL_FILES,
  breadById,
  grade,
  newToastFile,
  ratePerSecond,
  smokePerSecond,
  targetFor,
  type BreadId,
  type CrumbFile,
  type FolderId,
  type Grade,
} from './toaster'

export interface Settings {
  level: number
  voltage: number
  bread: BreadId
  autoPop: boolean
  bagelMode: boolean
  popForce: number
  sensitivity: number
  sound: boolean
  theme: 'golden' | 'burnt'
  wallpaper: 'wheat' | 'gingham' | 'void'
}

export interface Slice { bread: BreadId; doneness: number }

export type OsEventKind = 'bagel' | 'jam' | 'escaped' | 'golden' | 'trayFull' | 'alarmOff' | 'carbon'
export interface OsEvent { id: number; kind: OsEventKind; text?: string }

export interface ToastResult { bread: BreadId; doneness: number; grade: Grade; n: number }

export interface OsState {
  settings: Settings
  slice: Slice | null
  lever: boolean
  jammed: boolean
  jamNotified: boolean
  smoke: number
  smokeHist: number[]
  alarm: boolean
  alarmTest: boolean
  towelWaves: number
  popId: number
  last: ToastResult | null
  history: ToastResult[]
  toastCount: number
  files: CrumbFile[]
  crumbs: number
  events: OsEvent[]
  seq: number
}

export const TRAY_CAPACITY = 400
export const TICK_MS = 250

export type OsAction =
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'insert'; bread: BreadId }
  | { type: 'lever' }
  | { type: 'pop' }
  | { type: 'tick' }
  | { type: 'towel' }
  | { type: 'testAlarm' }
  | { type: 'endTest' }
  | { type: 'emptyTray' }
  | { type: 'deleteFile'; id: string }
  | { type: 'restoreFile'; id: string }
  | { type: 'saveFile'; id: string; content: string }
  | { type: 'addFile'; file: CrumbFile }
  | { type: 'moveFile'; id: string; folder: FolderId }

export const initialState = (): OsState => ({
  settings: { level: 5, voltage: 120, bread: 'white', autoPop: true, bagelMode: false, popForce: 5, sensitivity: 40, sound: true, theme: 'golden', wallpaper: 'wheat' },
  slice: { bread: 'white', doneness: 0 },
  lever: false,
  jammed: false,
  jamNotified: false,
  smoke: 0,
  smokeHist: Array(120).fill(0),
  alarm: false,
  alarmTest: false,
  towelWaves: 0,
  popId: 0,
  last: null,
  history: [],
  toastCount: 0,
  files: INITIAL_FILES,
  crumbs: 347,
  events: [],
  seq: 1,
})

function emit(s: OsState, kind: OsEventKind, text?: string): OsState {
  return { ...s, seq: s.seq + 1, events: [...s.events, { id: s.seq, kind, text }].slice(-12) }
}

function pop(s: OsState): OsState {
  if (!s.lever || !s.slice) return { ...s, lever: false }
  const n = s.toastCount + 1
  const bread = breadById(s.slice.bread)
  const g = grade(s.slice.doneness)
  const escaped = s.settings.popForce >= 9
  const file = newToastFile(n, bread.name, s.slice.doneness, escaped ? 'desktop' : 'toasted')
  const crumbs = s.crumbs + 4 + Math.round(s.slice.doneness / 15)
  const result: ToastResult = { bread: bread.id, doneness: s.slice.doneness, grade: g, n }
  let next: OsState = {
    ...s,
    lever: false,
    jammed: false,
    jamNotified: false,
    popId: s.popId + 1,
    toastCount: n,
    last: result,
    history: [...s.history, result].slice(-12),
    files: [...s.files, file],
    crumbs,
    slice: escaped ? null : s.slice,
  }
  if (escaped) next = emit(next, 'escaped', file.name)
  else if (g.label === 'GOLDEN') next = emit(next, 'golden')
  else if (g.label === 'Carbon') next = emit(next, 'carbon')
  if (s.crumbs < TRAY_CAPACITY && crumbs >= TRAY_CAPACITY) next = emit(next, 'trayFull')
  return next
}

export function reducer(s: OsState, a: OsAction): OsState {
  switch (a.type) {
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } }

    case 'insert':
      if (s.lever) return s
      return { ...s, slice: { bread: a.bread, doneness: 0 }, settings: { ...s.settings, bread: a.bread } }

    case 'lever': {
      if (s.lever) return s
      if (s.alarm) return s
      const slice = s.slice ?? { bread: s.settings.bread, doneness: 0 }
      let next: OsState = { ...s, slice, lever: true, jammed: s.settings.autoPop && Math.random() < 0.12, jamNotified: false }
      if (slice.bread === 'bagel' && !s.settings.bagelMode) next = emit(next, 'bagel')
      return next
    }

    case 'pop':
      return pop(s)

    case 'tick': {
      const dt = TICK_MS / 1000
      if (!s.lever && s.smoke <= 0 && !s.alarm) return s
      let next: OsState = s
      if (s.lever && s.slice) {
        const bread = breadById(s.slice.bread)
        const doneness = s.slice.doneness + ratePerSecond(s.settings.voltage, bread, s.settings.bagelMode) * dt
        next = { ...next, slice: { ...s.slice, doneness }, smoke: s.smoke + smokePerSecond(doneness) * dt }
        const target = targetFor(s.settings.level)
        if (doneness >= target && s.settings.autoPop) {
          if (!s.jammed) next = pop(next)
          else if (!s.jamNotified) next = emit({ ...next, jamNotified: true }, 'jam')
        }
      } else {
        next = { ...next, smoke: Math.max(0, s.smoke - (s.alarm ? 0.6 : 3.2) * dt) }
      }
      if (!next.alarm && next.smoke >= s.settings.sensitivity) {
        // The alarm always wins. Emergency eject.
        next = pop({ ...next, alarm: true, towelWaves: 0 })
        next = { ...next, alarm: true }
      }
      if (next.alarm && !next.alarmTest && next.smoke < 10) {
        next = emit({ ...next, alarm: false }, 'alarmOff', `${next.towelWaves} tea towel waves`)
      }
      return { ...next, smokeHist: [...next.smokeHist.slice(1), next.smoke] }
    }

    case 'towel':
      if (!s.alarm) return s
      return { ...s, towelWaves: s.towelWaves + 1, smoke: Math.max(0, s.smoke - 4) }

    case 'testAlarm':
      return s.alarm ? s : { ...s, alarm: true, alarmTest: true, towelWaves: 0 }

    case 'endTest':
      return s.alarmTest ? { ...s, alarm: false, alarmTest: false } : s

    case 'emptyTray':
      return { ...s, crumbs: 0 }

    case 'deleteFile':
      return {
        ...s,
        files: s.files.flatMap((f) => (f.id !== a.id ? [f] : f.locked ? [f] : f.folder === 'compost' ? [] : [{ ...f, folder: 'compost' as const }])),
      }

    case 'restoreFile':
      return { ...s, files: s.files.map((f) => (f.id === a.id ? { ...f, folder: 'tray' } : f)) }

    case 'saveFile':
      return { ...s, files: s.files.map((f) => (f.id === a.id ? { ...f, content: a.content, size: Math.max(1, Math.round(a.content.length / 20)) } : f)) }

    case 'addFile':
      return { ...s, files: [...s.files, a.file] }

    case 'moveFile':
      return { ...s, files: s.files.map((f) => (f.id === a.id ? { ...f, folder: a.folder } : f)) }
  }
}

// ---------------------------------------------------------------- context

export type AppId = 'toaster' | 'settings' | 'explorer' | 'alarm' | 'spread' | 'tasks' | 'pad' | 'about' | 'dialog'

export interface DialogAction { label: string; run?: () => void; primary?: boolean }
export interface DialogSpec { icon: string; title: string; text: string; actions?: DialogAction[] }

export interface OsApi {
  state: OsState
  dispatch: Dispatch<OsAction>
  open: (app: AppId, opts?: { fileId?: string }) => void
  dialog: (spec: DialogSpec) => void
}

export const OsContext = createContext<OsApi | null>(null)

export function useOs(): OsApi {
  const v = useContext(OsContext)
  if (!v) throw new Error('useOs must be used inside the toaster')
  return v
}
