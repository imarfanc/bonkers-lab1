import { useCallback, useEffect, useRef, useState } from 'react'
import { App as AntApp, Button, Modal, Progress, Statistic, Switch, Tag, Tooltip } from 'antd'
import { CaretRightOutlined, HomeOutlined, MutedOutlined, PauseOutlined, SoundOutlined } from '@ant-design/icons'
import GhostSprite from './Ghost'
import { Sfx } from './sound'
import {
  CAPACITY,
  MAX_BULBS,
  QUIRK_INFO,
  clock,
  closeDoors,
  floorById,
  levelNews,
  load,
  nearestFloor,
  needed,
  newGame,
  openDoors,
  press,
  shiftName,
  shuffled,
  step,
  stoppedAt,
  type GameEvent,
  type GameState,
  type Ghost,
} from './game'

type Tone = 'good' | 'bad' | 'odd' | 'plain'

interface LogLine {
  id: number
  at: string
  text: string
  tone: Tone
}

interface Exit {
  ghost: Ghost
  reward: number
  at: number
  floor: string
}

interface Best {
  ecto: number
  level: number
}

const BEST_KEY = 'haunted-elevator-best-v1'
const label = (id: string) => floorById(id).label

const THANKS = ['They tip in cold spots.', 'They said thank you. It echoed for a while.', 'They left a faint smell of lavender and regret.', 'They will speak well of you in their memoirs.', 'The car is two degrees warmer now.']
const ALARMS = ['The alarm rings. Somewhere, a ghost hits snooze.', 'You ring the alarm. The building rings back.', 'Help is on the way. Help has been on the way since 1931.', 'The alarm bell asks you to stop ringing the alarm bell.', 'Nothing happens, loudly.']
const EPITAPHS = [
  'Here lies your shift. It went down. Then up. Then down.',
  'The lights are out. The ghosts are delighted. You have been promoted to ghost.',
  'Your car has been taken over by the passengers. They are pressing all the buttons.',
  'The building thanks you in a language you cannot hear.',
]

function loadBest(): Best {
  try {
    const b: unknown = JSON.parse(localStorage.getItem(BEST_KEY) ?? 'null')
    if (b && typeof b === 'object' && typeof (b as Best).ecto === 'number') return b as Best
  } catch {
    // no best yet
  }
  return { ecto: 0, level: 1 }
}

function Patience({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100
  const tone = value > 0.6 ? 'ok' : value > 0.3 ? 'warn' : 'danger'
  return (
    <div className={`patience ${tone}`} role="meter" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Patience">
      <div className="patience-fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

function Dial({ s }: { s: GameState }) {
  const n = s.floors.length
  const p = n > 1 ? s.pos / (n - 1) : 0.5
  const angle = (f: number) => (-80 + f * 160) * (Math.PI / 180)
  const cx = 130
  const cy = 122
  const going = s.phase === 'moving' && s.target ? Math.sign(s.floors.indexOf(s.target) - s.pos) : 0
  return (
    <div className="dial-wrap">
      <span className={`arrow up ${going > 0 ? 'lit' : ''}`}>▲</span>
      <svg className="dial" viewBox="0 0 260 136" role="img" aria-label={`Floor indicator: ${label(nearestFloor(s))}`}>
        <defs>
          <radialGradient id="dialFace" cx="50%" cy="100%" r="100%">
            <stop offset="0%" stopColor="#f4e7c4" />
            <stop offset="70%" stopColor="#d9c48d" />
            <stop offset="100%" stopColor="#8a6a2c" />
          </radialGradient>
        </defs>
        <path d={`M ${cx - 122} ${cy} A 122 122 0 0 1 ${cx + 122} ${cy} Z`} fill="url(#dialFace)" stroke="#5a4317" strokeWidth="4" />
        {s.floors.map((id, i) => {
          const a = angle(n > 1 ? i / (n - 1) : 0.5)
          const x1 = cx + Math.sin(a) * 104
          const y1 = cy - Math.cos(a) * 104
          const x2 = cx + Math.sin(a) * 114
          const y2 = cy - Math.cos(a) * 114
          const lx = cx + Math.sin(a) * 88
          const ly = cy - Math.cos(a) * 88
          return (
            <g key={id}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3b2b0e" strokeWidth="2" />
              <text x={lx} y={ly + 4} textAnchor="middle" className={`dial-num ${id === s.target ? 'target' : ''}`}>
                {floorById(id).short}
              </text>
            </g>
          )
        })}
        <g transform={`rotate(${-80 + p * 160} ${cx} ${cy})`}>
          <path d={`M ${cx - 4} ${cy} L ${cx} ${cy - 100} L ${cx + 4} ${cy} Z`} fill="#2b1d07" />
        </g>
        <circle cx={cx} cy={cy} r="11" fill="#6b4f1d" stroke="#2b1d07" strokeWidth="2" />
      </svg>
      <span className={`arrow down ${going < 0 ? 'lit' : ''}`}>▼</span>
    </div>
  )
}

export default function App() {
  const { notification } = AntApp.useApp()
  const game = useRef<GameState>(newGame())
  const sfx = useRef<Sfx | null>(null)
  const [, setTick] = useState(0)
  const [started, setStarted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [over, setOver] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [startSound, setStartSound] = useState(true)
  const [log, setLog] = useState<LogLine[]>([])
  const [flicker, setFlicker] = useState(0)
  const [exits, setExits] = useState<Exit[]>([])
  const [best, setBest] = useState<Best>(loadBest)
  const [epitaph, setEpitaph] = useState(EPITAPHS[0])
  const logId = useRef(0)
  const alarmAt = useRef(-10)
  const rerender = () => setTick((t) => t + 1)
  const notify = useRef(notification)
  notify.current = notification

  if (!sfx.current) sfx.current = new Sfx()

  useEffect(() => () => sfx.current?.close(), [])

  const addLog = useCallback((text: string, tone: Tone = 'plain') => {
    const at = clock(game.current.time)
    setLog((l) => [{ id: logId.current++, at, text, tone }, ...l].slice(0, 9))
  }, [])

  // The main loop
  useEffect(() => {
    if (!started || paused || over) return
    let raf = 0
    let last = performance.now()
    let acc = 0
    let lastPhase = game.current.phase
    let warned333 = false
    const s = () => game.current
    const sound = sfx.current

    const handle = (events: GameEvent[]) => {
      for (const e of events) {
        switch (e.type) {
          case 'spawn':
            addLog(`${e.ghost.name} is waiting at ${label(e.ghost.from)}: \u201c${e.ghost.line}\u201d`, 'odd')
            break
          case 'board':
            addLog(e.ghost.quirk === 'shy' ? `${e.ghost.name} slipped in, relieved the car was empty. Going to ${label(e.ghost.to)}.` : `${e.ghost.name} got in. Going to ${label(e.ghost.to)}.`)
            break
          case 'deliver':
            sound?.coin()
            setExits((x) => [...x.filter((q) => s().time - q.at < 2), { ghost: e.ghost, reward: e.reward, at: s().time, floor: e.ghost.to }])
            addLog(`Delivered ${e.ghost.name} to ${label(e.ghost.to)}. +${e.reward} ml of ectoplasm. ${THANKS[e.ghost.id % THANKS.length]}`, 'good')
            break
          case 'haunt':
            sound?.wail()
            setFlicker((f) => f + 1)
            addLog(`${e.ghost.name} ran out of patience and haunted the lights. One bulb gone.${s().scramble > 0 ? ' The panel is possessed!' : ''}`, 'bad')
            break
          case 'fickle':
            addLog(`${e.ghost.name} changed their mind: not ${label(e.was)} after all. ${label(e.ghost.to)} now.`, 'odd')
            break
          case 'refuse':
            addLog(e.reason === 'shy' ? `${e.ghost.name} will not get in while other ghosts are watching.` : `The car is full. ${e.ghost.name} sighs a cold sigh and waits.`, 'odd')
            break
          case 'depart':
            sound?.thunk()
            break
          case 'pass':
            sound?.tick()
            break
          case 'arrive':
            sound?.ding()
            break
          case 'levelUp':
            sound?.chime()
            notify.current.open({
              title: `Shift ${e.level}: ${shiftName(e.level)}`,
              description: `${levelNews(e.level)} You found a spare bulb.`,
              placement: 'top',
              className: 'he-notice',
              duration: 6,
            })
            addLog(`Shift complete. Now working ${shiftName(e.level)}.${e.unlocked.length ? ` New floors: ${e.unlocked.map(label).join(', ')}.` : ''}`, 'good')
            break
          case 'gameOver': {
            sound?.hum(false)
            sound?.gameOver()
            const g = s()
            setEpitaph(EPITAPHS[g.delivered % EPITAPHS.length])
            setBest((b) => {
              const nb = g.ecto > b.ecto ? { ecto: g.ecto, level: g.level } : b
              try {
                localStorage.setItem(BEST_KEY, JSON.stringify(nb))
              } catch {
                // storage full or blocked
              }
              return nb
            })
            addLog('The last bulb went out.', 'bad')
            setOver(true)
            break
          }
        }
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const events = step(s(), dt, Math.random)
      if (events.length) handle(events)
      const phase = s().phase
      if (phase !== lastPhase) {
        if (phase === 'moving' || lastPhase === 'moving') sound?.hum(phase === 'moving')
        lastPhase = phase
      }
      if (!warned333 && clock(s().time) === '3:33 AM') {
        warned333 = true
        addLog('It is 3:33 AM. Of course it is.', 'odd')
      }
      acc += dt
      if (acc >= 1 / 30) {
        acc = 0
        setTick((t) => t + 1)
      }
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      sound?.hum(false)
    }
  }, [started, paused, over, addLog])

  // Take a break when the tab is hidden
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && started && !over) setPaused(true)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [started, over])

  const s = game.current
  const live = started && !paused && !over

  const onFloor = (id: string) => {
    if (!live) return
    sfx.current?.click()
    const r = press(s, id)
    if (r === 'here') addLog(`You are already at ${label(id)}. The ghosts admire your enthusiasm.`)
    rerender()
  }
  const onOpen = () => {
    if (!live) return
    sfx.current?.click()
    openDoors(s)
    rerender()
  }
  const onClose = () => {
    if (!live) return
    sfx.current?.click()
    closeDoors(s)
    rerender()
  }
  const onAlarm = () => {
    if (!live) return
    if (s.time - alarmAt.current < 3) return
    alarmAt.current = s.time
    sfx.current?.bell()
    addLog(ALARMS[Math.floor(Math.random() * ALARMS.length)], 'odd')
  }

  // Keyboard: O opens, C closes
  const keyRef = useRef({ onOpen, onClose })
  keyRef.current = { onOpen, onClose }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea')) return
      if (e.key === 'o' || e.key === 'O') keyRef.current.onOpen()
      if (e.key === 'c' || e.key === 'C') keyRef.current.onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggleSound = () => {
    const fx = sfx.current
    if (!fx) return
    if (soundOn) {
      fx.disable()
      setSoundOn(false)
    } else {
      fx.enable()
      fx.click()
      setSoundOn(true)
    }
  }

  const clockIn = () => {
    if (startSound && !soundOn) {
      sfx.current?.enable()
      setSoundOn(true)
    }
    if (over) {
      game.current = newGame()
      setLog([])
      setExits([])
      setOver(false)
    }
    setStarted(true)
    setPaused(false)
    addLog('You clock in. The car hums. Somewhere above you, something laughs politely.', 'odd')
  }

  const here = stoppedAt(s)
  const near = nearestFloor(s)
  const floorDef = floorById(here ?? near)
  const riders = s.ghosts.filter((g) => g.state === 'riding')
  const waiting = s.ghosts.filter((g) => g.state === 'waiting')
  const hallGhosts = here ? waiting.filter((g) => g.from === here) : []
  const visibleExits = exits.filter((x) => s.time - x.at < 1.6 && x.floor === here)
  const scrambling = s.scramble > 0
  const panelOrder = scrambling ? shuffled([...s.floors].reverse(), s.scrambleSeed) : [...s.floors].reverse()
  const p = s.floors.length > 1 ? s.pos / (s.floors.length - 1) : 0
  const shiftPct = Math.round((s.shiftDelivered / needed(s.level)) * 100)
  const darkness = (MAX_BULBS - s.bulbs) * 0.075

  return (
    <div className={`he-page ${scrambling ? 'possessed' : ''} ${s.bulbs <= 1 && started ? 'last-bulb' : ''}`}>
      <div className="darkness" style={{ opacity: darkness }} aria-hidden="true" />
      {flicker > 0 && <div key={flicker} className="flicker" aria-hidden="true" />}

      <header className="he-header">
        <a className="lab-link" href="../../">
          <HomeOutlined /> Bonkers Lab
        </a>
        <div className="marquee">
          <div className="marquee-title">Haunted Elevator</div>
          <div className="marquee-sub">Car No. 13 · Night operator wanted · No living passengers since 1931</div>
        </div>
        <div className="header-tools">
          <Tooltip title={soundOn ? 'Sound off' : 'Sound on (dings, hums, one wail)'}>
            <Button shape="circle" icon={soundOn ? <SoundOutlined /> : <MutedOutlined />} onClick={toggleSound} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'} />
          </Tooltip>
          <Tooltip title={paused ? 'Back to work' : 'Take a break'}>
            <Button shape="circle" icon={paused ? <CaretRightOutlined /> : <PauseOutlined />} onClick={() => started && !over && setPaused((v) => !v)} disabled={!started || over} aria-label="Pause" />
          </Tooltip>
        </div>
      </header>

      <section className="gauges">
        <div className="gauge">
          <Statistic title="Ectoplasm" value={s.ecto} suffix="ml" styles={{ content: { color: '#b8f55a', fontFamily: 'var(--engraved)', textShadow: '0 0 12px rgba(163,230,53,0.55)' } }} />
        </div>
        <div className="gauge">
          <div className="gauge-title">Shift {s.level}</div>
          <div className="gauge-value small">{shiftName(s.level)}</div>
          <Progress percent={shiftPct} showInfo={false} size="small" strokeColor="#a3e635" railColor="rgba(163,230,53,0.12)" />
          <div className="gauge-foot">
            {s.shiftDelivered} of {needed(s.level)} ghosts delivered
          </div>
        </div>
        <div className="gauge">
          <div className="gauge-title">Light bulbs</div>
          <div className="bulbs" aria-label={`${s.bulbs} of ${MAX_BULBS} bulbs left`}>
            {Array.from({ length: MAX_BULBS }, (_, i) => (
              <span key={i} className={`bulb ${i < s.bulbs ? 'on' : 'off'}`}>
                💡
              </span>
            ))}
          </div>
          <div className="gauge-foot">Lose them all and the shift ends</div>
        </div>
        <div className="gauge">
          <div className="gauge-title">Building clock</div>
          <div className="gauge-value">{clock(s.time)}</div>
          <div className="gauge-foot">Streak {s.streak} · best {s.bestStreak}</div>
        </div>
      </section>

      <main className="he-main">
        <section className="shaft" aria-label="Shaft map" style={{ ['--n' as string]: s.floors.length, ['--p' as string]: p }}>
          <div className="shaft-title">Shaft</div>
          <div className="shaft-track">
            {s.floors.map((id) => {
              const calls = waiting.filter((g) => g.from === id).length
              const wanted = riders.some((g) => g.to === id)
              return (
                <div key={id} className={`shaft-row ${id === s.target ? 'target' : ''} ${wanted ? 'wanted' : ''}`}>
                  <span className="shaft-label">{floorById(id).short}</span>
                  <span className="shaft-calls">{calls > 0 ? '👻'.repeat(Math.min(calls, 3)) : ''}</span>
                </div>
              )
            })}
            <div className="shaft-car" />
          </div>
        </section>

        <section className="car-col">
          <Dial s={s} />
          <div className={`doorway ${s.phase === 'moving' ? 'moving' : ''}`}>
            <div className="scene" style={{ background: `radial-gradient(ellipse at 50% 40%, ${floorDef.tint}, #050605 80%)` }}>
              <div className="scene-emoji" aria-hidden="true">
                {floorDef.scene}
              </div>
              <div className="scene-label">{floorDef.label}</div>
              <div className="scene-blurb">{floorDef.blurb}</div>
              <div className="hall">
                {hallGhosts.map((g) => (
                  <Tooltip key={g.id} title={`${g.name}: \u201c${g.line}\u201d`}>
                    <div className="hall-ghost">
                      <GhostSprite hue={g.hue} accessory={g.accessory} headless={g.headless} patience={g.patience} size={50} className="floaty" />
                    </div>
                  </Tooltip>
                ))}
                {visibleExits.map((x) => (
                  <div key={`x${x.ghost.id}`} className="exit-ghost">
                    <GhostSprite hue={x.ghost.hue} accessory={x.ghost.accessory} headless={x.ghost.headless} patience={1} size={50} />
                    <span className="reward">+{x.reward} ml</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="door door-left" style={{ transform: `translateX(${-s.door * 100}%)` }} />
            <div className="door door-right" style={{ transform: `translateX(${s.door * 100}%)` }} />
            <div className="door-frame" />
          </div>

          <div className="riders">
            <div className="riders-head">
              <span>Passengers</span>
              <span className="load">
                {load(s)} / {CAPACITY} spaces
              </span>
            </div>
            {riders.length === 0 ? (
              <div className="riders-empty">The car is empty. You think. You hope.</div>
            ) : (
              <div className="rider-list">
                {riders.map((g) => (
                  <div key={g.id} className={`rider ${g.patience < 0.3 ? 'rattled' : ''}`}>
                    <GhostSprite hue={g.hue} accessory={g.accessory} headless={g.headless} patience={g.patience} size={40} className="floaty" />
                    <div className="rider-info">
                      <div className="rider-name">{g.name}</div>
                      <div className="rider-to">
                        to <strong>{label(g.to)}</strong>
                        {g.quirk !== 'normal' && (
                          <Tooltip title={QUIRK_INFO[g.quirk]}>
                            <Tag className="quirk">{g.quirk}</Tag>
                          </Tooltip>
                        )}
                      </div>
                      <Patience value={g.patience} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="panel-col">
          <div className="brass-panel">
            <div className="plate">Operator panel · Car 13</div>
            <div className="buttons">
              {panelOrder.map((id) => {
                const f = floorById(id)
                const calls = waiting.filter((g) => g.from === id).length
                const wanted = riders.some((g) => g.to === id)
                const cls = ['floor-btn', id === s.target ? 'lit' : '', id === here ? 'here' : '', id === 'forgot' ? 'forgot' : '', scrambling ? 'jitter' : ''].join(' ')
                return (
                  <button key={id} className={cls} onClick={() => onFloor(id)} title={f.label} aria-label={`Go to ${f.label}${calls ? `, ${calls} waiting` : ''}${wanted ? ', a passenger wants this floor' : ''}`}>
                    <span className="btn-face">{f.short}</span>
                    {calls > 0 && <span className="call-lamp">{calls}</span>}
                    {wanted && <span className="dest-dot" />}
                  </button>
                )
              })}
            </div>
            <div className="door-buttons">
              <button className="door-btn" onClick={onOpen} title="Open doors (O)" aria-label="Open doors">
                ◀▶
              </button>
              <button className="door-btn" onClick={onClose} title="Close doors (C)" aria-label="Close doors">
                ▶◀
              </button>
              <button className="door-btn alarm" onClick={onAlarm} title="Alarm" aria-label="Ring the alarm">
                🔔
              </button>
            </div>
            {scrambling && <div className="possessed-note">The panel is possessed! The buttons have swapped places for {Math.ceil(s.scramble)} s.</div>}
            <div className="panel-legend">
              <span>
                <i className="lamp-key" /> ghosts waiting
              </span>
              <span>
                <i className="dot-key" /> a passenger’s stop
              </span>
            </div>
          </div>

          <div className="callboard">
            <div className="callboard-title">Calls waiting</div>
            {waiting.length === 0 ? (
              <div className="riders-empty">No calls. Suspicious.</div>
            ) : (
              [...waiting]
                .sort((a, b) => a.patience - b.patience)
                .map((g) => (
                  <div key={g.id} className="call">
                    <GhostSprite hue={g.hue} accessory={g.accessory} headless={g.headless} patience={g.patience} size={30} />
                    <div className="call-info">
                      <div className="call-name">{g.name}</div>
                      <div className="call-route">
                        at <strong>{floorById(g.from).short}</strong> → {floorById(g.to).short}
                        {g.quirk !== 'normal' && <span className="call-quirk"> · {g.quirk}</span>}
                      </div>
                      <Patience value={g.patience} />
                    </div>
                  </div>
                ))
            )}
          </div>
        </section>
      </main>

      <section className="logbook" aria-live="polite">
        <div className="logbook-title">Operator’s logbook</div>
        {log.length === 0 ? (
          <div className="log-line plain">
            <span className="log-at">--:--</span> The logbook is blank. The ink is also, faintly, breathing.
          </div>
        ) : (
          log.map((l) => (
            <div key={l.id} className={`log-line ${l.tone}`}>
              <span className="log-at">{l.at}</span> {l.text}
            </div>
          ))
        )}
      </section>

      <footer className="he-footer">Haunted Elevator · Part of the Bonkers Lab · Please do not feed the passengers after midnight, or before it.</footer>

      <Modal open={!started} closable={false} mask={{ closable: false }} footer={null} centered className="he-modal" width={560}>
        <div className="intro">
          <div className="intro-badge">🛗</div>
          <h2>Night operator wanted</h2>
          <p>
            Car No. 13 serves a building with <em>impossible floors</em>. Your passengers are dead, polite (mostly) and running out of patience. Get them where they are going before they lose it and take a light bulb with them.
          </p>
          <ul>
            <li>Press a floor button to send the car there. The doors close, the car travels, the doors open.</li>
            <li>Ghosts get off at their floor and get on if there is room. The car holds {CAPACITY}.</li>
            <li>Deliver enough ghosts to finish a shift. Each shift opens stranger floors.</li>
            <li>Lose all {MAX_BULBS} bulbs and the shift is over. Forever. Well, until you click restart.</li>
          </ul>
          <label className="intro-sound">
            <Switch checked={startSound} onChange={setStartSound} size="small" /> Sound (made live in your browser)
          </label>
          <Button type="primary" size="large" block onClick={clockIn}>
            Clock in
          </Button>
          {best.ecto > 0 && (
            <div className="intro-best">
              Your best night: {best.ecto} ml of ectoplasm, shift {best.level}.
            </div>
          )}
        </div>
      </Modal>

      <Modal open={paused && !over} closable={false} footer={null} centered className="he-modal" width={420} onCancel={() => setPaused(false)}>
        <div className="intro">
          <div className="intro-badge">☕</div>
          <h2>On break</h2>
          <p>The ghosts have agreed to wait. Their patience is frozen. So is the coffee, somehow.</p>
          <Button type="primary" size="large" block onClick={() => setPaused(false)}>
            Back to the panel
          </Button>
        </div>
      </Modal>

      <Modal open={over} closable={false} mask={{ closable: false }} footer={null} centered className="he-modal" width={520}>
        <div className="intro">
          <div className="intro-badge dead">🕯️</div>
          <h2>The lights are out</h2>
          <p>{epitaph}</p>
          <div className="final-stats">
            <Statistic title="Ectoplasm" value={s.ecto} suffix="ml" />
            <Statistic title="Delivered" value={s.delivered} />
            <Statistic title="Shift reached" value={s.level} />
          </div>
          <p className="intro-best">{s.ecto >= best.ecto && s.ecto > 0 ? 'A new best night. The building is quietly impressed.' : `Your best night: ${best.ecto} ml, shift ${best.level}.`}</p>
          <Button type="primary" size="large" block onClick={clockIn}>
            Clock in again
          </Button>
        </div>
      </Modal>
    </div>
  )
}
