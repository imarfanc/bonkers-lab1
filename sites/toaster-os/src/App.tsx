import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Button, Progress } from 'antd'
import { HomeOutlined } from '@ant-design/icons'
import Window, { type WinState } from './Window'
import ToastOMeter from './apps/ToastOMeter'
import Settings from './apps/Settings'
import Explorer from './apps/Explorer'
import Alarm from './apps/Alarm'
import Spreadsheet from './apps/Spreadsheet'
import { About, Crustpad, Dialog, TaskManager } from './apps/Misc'
import { OsContext, TICK_MS, initialState, reducer, type AppId, type DialogSpec, type OsApi } from './state'
import { BOOT_LINES } from './toaster'

type Phase = 'boot' | 'desktop' | 'off'
type LaunchId = Exclude<AppId, 'dialog' | 'pad'>

const APPS: Record<LaunchId, { title: string; icon: string; w: number; blurb: string }> = {
  toaster: { title: 'Toast-o-meter', icon: '🍞', w: 430, blurb: 'Make toast. The main app. The only app, spiritually.' },
  settings: { title: 'Browning Settings', icon: '🎛️', w: 420, blurb: 'Levels, voltage, pop force, regret.' },
  explorer: { title: 'Crumb Explorer', icon: '🗂️', w: 580, blurb: 'Browse the files in your crumb tray.' },
  alarm: { title: 'Smoke Alarm', icon: '🚨', w: 380, blurb: 'Watches your toast. Judges your toast.' },
  spread: { title: 'Spreadsheet', icon: '🧈', w: 400, blurb: 'Spread butter across cells A1:H9.' },
  tasks: { title: 'Toask Manager', icon: '📊', w: 480, blurb: 'See what is running. End what is not essential.' },
  about: { title: 'About Toaster OS', icon: 'ℹ️', w: 340, blurb: 'Specs, licences and a picture of bread.' },
}
const LAUNCH_ORDER: LaunchId[] = ['toaster', 'explorer', 'settings', 'alarm', 'spread', 'tasks', 'about']

function useMedia(q: string) {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const [phase, setPhase] = useState<Phase>('boot')
  const [bootLine, setBootLine] = useState(0)
  const [wins, setWins] = useState<WinState[]>([])
  const [specs, setSpecs] = useState<Record<number, DialogSpec>>({})
  const [startOpen, setStartOpen] = useState(false)
  const [selIcon, setSelIcon] = useState<string | null>(null)
  const [shakeId, setShakeId] = useState<number | null>(null)
  const [balloon, setBalloon] = useState<{ id: number; text: string } | null>(null)
  const [now, setNow] = useState(() => new Date())
  const ids = useRef(1)
  const topZ = useRef(10)
  const lastEvent = useRef(0)
  const mobile = useMedia('(max-width: 700px)')
  const coarse = useMedia('(pointer: coarse)')

  // ------------------------------------------------------------- window manager
  const focus = useCallback((id: number) => {
    setWins((ws) => {
      const w = ws.find((x) => x.id === id)
      if (!w || (w.z === topZ.current && !w.min)) return ws
      topZ.current += 1
      return ws.map((x) => (x.id === id ? { ...x, z: topZ.current, min: false } : x))
    })
  }, [])

  const spawn = useCallback((partial: Omit<WinState, 'id' | 'x' | 'y' | 'z' | 'min' | 'max'>) => {
    const id = ids.current++
    topZ.current += 1
    const n = id % 7
    const x = Math.max(8, Math.min(120 + n * 34 + (partial.dialog ? 120 : 0), window.innerWidth - partial.w - 12))
    const y = Math.max(8, Math.min(24 + n * 28 + (partial.dialog ? 60 : 0), window.innerHeight - 260))
    setWins((ws) => [...ws, { ...partial, id, x, y, z: topZ.current, min: false, max: false }])
    return id
  }, [])

  const open = useCallback<OsApi['open']>((app, opts) => {
    setStartOpen(false)
    if (app === 'dialog') return
    if (app === 'pad') {
      const fileId = opts?.fileId
      const existing = wins.find((w) => w.app === 'pad' && w.fileId === fileId)
      if (existing) return focus(existing.id)
      const file = state.files.find((f) => f.id === fileId)
      spawn({ app: 'pad', title: `${file?.name ?? 'Untitled'} – Crustpad`, icon: '📝', w: 400, fileId })
      return
    }
    const existing = wins.find((w) => w.app === app)
    if (existing) return focus(existing.id)
    const meta = APPS[app]
    spawn({ app, title: meta.title, icon: meta.icon, w: meta.w })
  }, [wins, state.files, focus, spawn])

  const dialog = useCallback((spec: DialogSpec) => {
    const id = spawn({ app: 'dialog', title: spec.title, icon: spec.icon, w: 340, dialog: true })
    setSpecs((s) => ({ ...s, [id]: spec }))
  }, [spawn])

  const close = (id: number) => {
    setWins((ws) => ws.filter((w) => w.id !== id))
    setSpecs((s) => {
      if (!(id in s)) return s
      const next = { ...s }
      delete next[id]
      return next
    })
  }
  const patch = (id: number, p: Partial<WinState>) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...p } : w)))
  const activeId = useMemo(() => {
    const visible = wins.filter((w) => !w.min)
    return visible.length ? visible.reduce((a, b) => (b.z > a.z ? b : a)).id : null
  }, [wins])

  const api = useMemo<OsApi>(() => ({ state, dispatch, open, dialog }), [state, open, dialog])

  // ------------------------------------------------------------- clocks and loops
  useEffect(() => {
    const id = window.setInterval(() => dispatch({ type: 'tick' }), TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (phase !== 'boot') return
    if (bootLine < BOOT_LINES.length) {
      const t = window.setTimeout(() => setBootLine((n) => n + 1), 170 + Math.random() * 160)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setPhase('desktop'), 900)
    return () => window.clearTimeout(t)
  }, [phase, bootLine])

  useEffect(() => {
    if (phase !== 'boot') return
    const skip = () => setPhase('desktop')
    window.addEventListener('keydown', skip)
    return () => window.removeEventListener('keydown', skip)
  }, [phase])

  // Open the Toast-o-meter on first boot, so there is something to do.
  const booted = useRef(false)
  useEffect(() => {
    if (phase !== 'desktop' || booted.current) return
    booted.current = true
    open('toaster')
  }, [phase, open])

  useEffect(() => {
    if (!state.alarmTest) return
    const t = window.setTimeout(() => dispatch({ type: 'endTest' }), 3000)
    return () => window.clearTimeout(t)
  }, [state.alarmTest])

  useEffect(() => {
    if (!balloon) return
    const t = window.setTimeout(() => setBalloon(null), 4500)
    return () => window.clearTimeout(t)
  }, [balloon])

  useEffect(() => {
    if (shakeId === null) return
    const t = window.setTimeout(() => setShakeId(null), 650)
    return () => window.clearTimeout(t)
  }, [shakeId])

  // The beep. A square wave at roughly the pitch of disappointment.
  useEffect(() => {
    if (!state.alarm || !state.settings.sound) return
    let ctx: AudioContext
    try {
      ctx = new AudioContext()
    } catch {
      return
    }
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.value = 2950
    gain.gain.value = 0
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    void ctx.resume().catch(() => undefined)
    let on = false
    const id = window.setInterval(() => {
      on = !on
      gain.gain.setValueAtTime(on ? 0.05 : 0, ctx.currentTime)
    }, 230)
    return () => {
      window.clearInterval(id)
      osc.stop()
      void ctx.close()
    }
  }, [state.alarm, state.settings.sound])

  // Turn kernel events into dialogs and tray balloons.
  useEffect(() => {
    for (const e of state.events) {
      if (e.id <= lastEvent.current) continue
      lastEvent.current = e.id
      switch (e.kind) {
        case 'bagel':
          dialog({
            icon: '🥯', title: 'Bagel detected',
            text: 'A bagel is being toasted with Bagel Mode switched off. Both sides will be toasted equally, which bagels consider a hate crime.',
            actions: [
              { label: 'Turn on Bagel Mode', primary: true, run: () => dispatch({ type: 'settings', patch: { bagelMode: true } }) },
              { label: 'I live dangerously' },
            ],
          })
          break
        case 'jam':
          dialog({
            icon: '🌀', title: 'SPRING.DRV is not responding',
            text: 'Your toast reached its target, but the pop-up spring is jammed. The toast is still toasting. The toast does not know.',
            actions: [
              { label: 'Wiggle the lever', primary: true, run: () => dispatch({ type: 'pop' }) },
              { label: 'Let it ride' },
            ],
          })
          break
        case 'escaped':
          dialog({ icon: '🚀', title: 'Toast has left the window', text: `Pop-up force was set to ${state.settings.popForce}. Your toast cleared the window frame and landed on the desktop as ${e.text}. Load a new slice to continue.` })
          break
        case 'trayFull':
          dialog({ icon: '🗄️', title: 'Crumb tray full', text: 'The crumb tray is full. Toaster OS will now store new crumbs inside the heating element. This is fine. Empty the tray in Crumb Explorer.', actions: [{ label: 'Open Crumb Explorer', primary: true, run: () => open('explorer') }, { label: 'This is fine' }] })
          break
        case 'golden':
          setBalloon({ id: e.id, text: '🏆 Perfect golden toast! The toaster is proud of you. It will not say so out loud.' })
          break
        case 'carbon':
          setBalloon({ id: e.id, text: '🪨 You made carbon. Under enough pressure this becomes a diamond. Under butter it becomes a mistake.' })
          break
        case 'alarmOff':
          setBalloon({ id: e.id, text: `🧺 Smoke cleared after ${e.text}. The neighbours have stopped looking over.` })
          break
      }
    }
  }, [state.events, state.settings.popForce, dialog, open])

  useEffect(() => {
    if (!startOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setStartOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [startOpen])

  // ------------------------------------------------------------- screens
  if (phase === 'off') {
    return (
      <div className="off-screen">
        <p>It is now safe to unplug your toaster.</p>
        <small>Please wait for the crumbs to settle.</small>
        <Button onClick={() => { setWins([]); setSpecs({}); setBootLine(0); booted.current = false; setPhase('boot') }}>🔌 Plug it back in</Button>
        <a href="../../" className="off-lab"><HomeOutlined /> Back to the Bonkers Lab</a>
      </div>
    )
  }

  if (phase === 'boot') {
    return (
      <div className="boot" onClick={() => setPhase('desktop')} role="button" tabIndex={0}>
        <pre>
          {BOOT_LINES.slice(0, bootLine).join('\n')}
          {bootLine < BOOT_LINES.length && <span className="cursor">_</span>}
        </pre>
        {bootLine >= BOOT_LINES.length && (
          <div className="splash">
            <div className="splash-logo">🍞</div>
            <h1>Toaster OS</h1>
            <p>2-Slice Edition</p>
            <div className="splash-bar"><i /><i /><i /></div>
          </div>
        )}
        <small className="boot-skip">Click or press any key to skip. Do not insert a fork.</small>
      </div>
    )
  }

  const deskFiles = state.files.filter((f) => f.folder === 'desktop')
  const iconClick = (key: string, run: () => void) => (e: MouseEvent) => {
    e.stopPropagation()
    setSelIcon(key)
    if (e.detail === 0 || e.detail === 2 || coarse) run()
  }

  const smokeOpacity = Math.min(0.85, state.smoke / 60)

  return (
    <OsContext.Provider value={api}>
      <div className={`os theme-${state.settings.theme} wp-${state.settings.wallpaper} ${state.alarm ? 'alarming' : ''}`}>
        <div className="desktop" onClick={() => { setSelIcon(null); setStartOpen(false) }}>
          <div className="wall-logo" aria-hidden>🍞</div>
          <div className="desk-icons">
            {LAUNCH_ORDER.map((id) => (
              <button key={id} className={`dicon ${selIcon === id ? 'sel' : ''}`} onClick={iconClick(id, () => open(id))} title={APPS[id].blurb}>
                <span>{APPS[id].icon}</span>
                <label>{APPS[id].title}</label>
              </button>
            ))}
            {deskFiles.map((f) => (
              <button key={f.id} className={`dicon escaped ${selIcon === f.id ? 'sel' : ''}`} onClick={iconClick(f.id, () => open('pad', { fileId: f.id }))} title="A toast that escaped the window">
                <span>{f.icon}</span>
                <label>{f.name}</label>
              </button>
            ))}
            <a className="dicon" href="../../" onClick={(e) => e.stopPropagation()} title="Leave the toaster">
              <span>🏠</span>
              <label>Bonkers Lab</label>
            </a>
          </div>

          {wins.map((w) => {
            const spec = specs[w.id]
            let body: ReactNode = null
            switch (w.app) {
              case 'toaster': body = <ToastOMeter />; break
              case 'settings': body = <Settings />; break
              case 'explorer': body = <Explorer onShake={() => setShakeId(w.id)} />; break
              case 'alarm': body = <Alarm />; break
              case 'spread': body = <Spreadsheet />; break
              case 'tasks': body = <TaskManager />; break
              case 'about': body = <About />; break
              case 'pad': body = <Crustpad key={w.fileId} fileId={w.fileId} onClose={() => close(w.id)} />; break
              case 'dialog': body = spec ? <Dialog spec={spec} onClose={() => close(w.id)} /> : null; break
            }
            const status = w.app === 'toaster'
              ? <>Slot 1: {state.lever ? 'toasting' : state.slice ? 'occupied' : 'empty'} · Slot 2: sulking · {state.toastCount} toasts served</>
              : undefined
            return (
              <Window
                key={w.id}
                win={w}
                active={w.id === activeId}
                mobile={mobile}
                shake={shakeId === w.id}
                onFocus={() => focus(w.id)}
                onMove={(x, y) => patch(w.id, { x, y })}
                onClose={() => close(w.id)}
                onMin={() => patch(w.id, { min: true })}
                onMax={() => patch(w.id, { max: !w.max })}
                status={status}
              >
                {body}
              </Window>
            )
          })}

          {state.smoke > 1 && (
            <div className="smoke-layer" style={{ opacity: smokeOpacity }} aria-hidden>
              {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${8 + i * 10}%`, animationDelay: `${i * 0.7}s` }} />)}
            </div>
          )}

          <p className="desk-foot">Toaster OS · Part of the Bonkers Lab · No forks were inserted during development</p>
        </div>

        {startOpen && (
          <div className="start-menu" onClick={(e) => e.stopPropagation()}>
            <div className="start-banner"><span>Toaster<b>OS</b></span></div>
            <ul>
              {LAUNCH_ORDER.map((id) => (
                <li key={id}><button onClick={() => open(id)}><span>{APPS[id].icon}</span>{APPS[id].title}</button></li>
              ))}
              <li className="sep" />
              <li><button onClick={() => { setStartOpen(false); dispatch({ type: 'pop' }) }} disabled={!state.lever}><span>⏏️</span>Eject toast</button></li>
              <li><button onClick={() => { setStartOpen(false); open('explorer') }}><span>🫗</span>Empty crumb tray…</button></li>
              <li><a href="../../"><span>🏠</span>Exit to Bonkers Lab</a></li>
              <li className="sep" />
              <li><button onClick={() => { setStartOpen(false); setPhase('off') }}><span>🔌</span>Unplug…</button></li>
            </ul>
          </div>
        )}

        <footer className="taskbar">
          <button className={`start-btn ${startOpen ? 'pressed' : ''}`} onClick={(e) => { e.stopPropagation(); setStartOpen((o) => !o) }}>
            🍞 <b>Start</b>
          </button>
          <div className="task-list">
            {wins.filter((w) => !w.dialog).map((w) => (
              <button
                key={w.id}
                className={`task ${w.id === activeId ? 'pressed' : ''}`}
                onClick={() => (w.id === activeId ? patch(w.id, { min: true }) : focus(w.id))}
                title={w.title}
              >
                <span>{w.icon}</span><em>{w.title}</em>
              </button>
            ))}
          </div>
          <div className="tray">
            <a href="../../" className="tray-lab" title="Back to the Bonkers Lab"><HomeOutlined /> <span>Bonkers Lab</span></a>
            {state.lever && <span title="Heating element on" className="tray-hot">🔥</span>}
            {state.smoke > 1 && <span title={`Smoke: ${state.smoke.toFixed(0)} ppm`}>💨</span>}
            <span title={`${state.crumbs} crumbs in the tray`}>🗄️{Math.round((state.crumbs / 400) * 100)}%</span>
            <time>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
          </div>
          {balloon && (
            <div className="balloon" key={balloon.id} role="status" onClick={() => setBalloon(null)}>{balloon.text}</div>
          )}
        </footer>

        {state.alarm && (
          <div className="alarm-overlay" role="alertdialog" aria-label="Smoke alarm">
            <div className="alarm-card">
              <div className="alarm-siren">🚨</div>
              <h2>{state.alarmTest ? 'THIS IS ONLY A TEST' : 'SMOKE DETECTED'}</h2>
              <p>{state.alarmTest ? 'Your toast is fine. Your ears are not.' : 'Emergency eject engaged. Open a window, apologise to the neighbours, and wave the tea towel at the ceiling like you mean it.'}</p>
              {!state.alarmTest && (
                <>
                  <Progress percent={Math.min(100, (state.smoke / Math.max(state.settings.sensitivity, 1)) * 100)} showInfo={false} strokeColor="#ff5252" railColor="rgba(255,255,255,0.25)" />
                  <Button size="large" className="towel-btn" onClick={() => dispatch({ type: 'towel' })}>
                    🧺 WAVE TEA TOWEL <small>({state.towelWaves})</small>
                  </Button>
                  <small>Smoke: {state.smoke.toFixed(0)} ppm · clears below 10</small>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </OsContext.Provider>
  )
}
