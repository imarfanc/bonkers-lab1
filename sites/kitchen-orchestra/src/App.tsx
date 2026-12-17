import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { App as AntApp, Button, Tooltip } from 'antd'
import { CaretRightFilled, ClearOutlined, CoffeeOutlined, HomeOutlined, PauseOutlined, ThunderboltOutlined } from '@ant-design/icons'
import Appliance from './Appliance'
import Knob from './Knob'
import { KitchenEngine, type SequencerState } from './audio'
import { INSTRUMENTS, PRESETS, STEPS, countHits, emptyPattern, pantryRaid, presetPattern, type InstrumentId, type Pattern } from './kitchen'
import { reviewLoop, type Review } from './review'

const BOUNCE: Keyframe[] = [
  { transform: 'translateY(0) scale(1, 1)' },
  { transform: 'translateY(-16px) scale(1.06, 0.94)', offset: 0.35 },
  { transform: 'translateY(0) scale(0.96, 1.05)', offset: 0.7 },
  { transform: 'translateY(0) scale(1, 1)' },
]
const GLOW: Keyframe[] = [
  { opacity: 0.9, transform: 'scale(0.6)' },
  { opacity: 0, transform: 'scale(1.5)' },
]

const MOODS = ['Simmering', 'Bubbling', 'On the boil', 'Rolling boil', 'Grease fire (rhythmic)']

function OvenWindow({ engine, playing }: { engine: KitchenEngine; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const g = el.getContext('2d')
    if (!g) return
    let raf = 0
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      el.width = Math.max(1, Math.round(el.clientWidth * dpr))
      el.height = Math.max(1, Math.round(el.clientHeight * dpr))
    }
    const buf = new Uint8Array(1024)

    const draw = () => {
      const w = el.width
      const h = el.height
      g.clearRect(0, 0, w, h)
      const analyser = engine.analyser
      g.lineWidth = Math.max(2, h / 40)
      g.strokeStyle = playing ? '#fdba74' : '#78716c'
      g.shadowColor = '#f97316'
      g.shadowBlur = playing ? 12 : 0
      g.beginPath()
      if (analyser && playing) {
        const data = buf.subarray(0, analyser.fftSize)
        analyser.getByteTimeDomainData(data)
        for (let i = 0; i < data.length; i++) {
          const x = (i / (data.length - 1)) * w
          const y = (data[i] / 255) * h
          if (i === 0) g.moveTo(x, y)
          else g.lineTo(x, y)
        }
      } else {
        g.moveTo(0, h / 2)
        g.lineTo(w, h / 2)
      }
      g.stroke()
      if (playing) raf = requestAnimationFrame(draw)
    }
    fit()
    draw()
    const ro = new ResizeObserver(() => {
      fit()
      if (!playing) draw()
    })
    ro.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [engine, playing])

  return (
    <div className={`ko-oven ${playing ? 'is-on' : ''}`}>
      <div className="ko-oven-label">Oven window · {playing ? 'light on' : 'light off'}</div>
      <div className="ko-oven-glass">
        <canvas ref={canvas} aria-label="Waveform of the loop, seen through the oven door" />
      </div>
    </div>
  )
}

function Hats({ value }: { value: number }) {
  return (
    <div className="ko-hats" aria-label={`${value} out of 5 chefs`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i))
        return (
          <span key={i} className="ko-hat">
            <span className="ko-hat-off">🧑‍🍳</span>
            <span className="ko-hat-on" style={{ width: `${fill * 100}%` }}>🧑‍🍳</span>
          </span>
        )
      })}
    </div>
  )
}

function Kitchen() {
  const { message } = AntApp.useApp()
  const [engine] = useState(() => new KitchenEngine())

  const [pattern, setPattern] = useState<Pattern>(() => presetPattern(PRESETS[0]))
  const [bpm, setBpm] = useState(PRESETS[0].bpm)
  const [swing, setSwing] = useState(PRESETS[0].swing)
  const [volume, setVolume] = useState(70)
  const [muted, setMuted] = useState<InstrumentId[]>([])
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(-1)
  const [presetKey, setPresetKey] = useState<string>(PRESETS[0].key)
  const [review, setReview] = useState<Review | null>(null)
  const [reviewNo, setReviewNo] = useState(0)
  const [bars, setBars] = useState(0)

  const live = useRef<SequencerState>({ pattern, bpm, swing, muted: new Set(muted) })
  live.current = { pattern, bpm, swing, muted: new Set(muted) }

  const stage = useRef<Partial<Record<InstrumentId, HTMLDivElement | null>>>({})
  const glow = useRef<Partial<Record<InstrumentId, HTMLDivElement | null>>>({})
  const paint = useRef<boolean | null>(null)
  const lastPointer = useRef('mouse')

  useEffect(() => () => engine.dispose(), [engine])

  useEffect(() => {
    engine.setVolume((volume / 100) * 0.9)
  }, [engine, volume])

  const bounce = useCallback((id: InstrumentId) => {
    const el = stage.current[id]
    const ring = glow.current[id]
    if (el && typeof el.animate === 'function') el.animate(BOUNCE, { duration: 260, easing: 'ease-out' })
    if (ring && typeof ring.animate === 'function') ring.animate(GLOW, { duration: 420, easing: 'ease-out' })
  }, [])

  const start = useCallback(() => {
    try {
      engine.unlock()
      engine.setVolume((volume / 100) * 0.9)
      engine.start(
        () => live.current,
        (s, hits) => {
          setStep(s)
          if (s === 0) setBars((b) => b + 1)
          for (const id of hits) bounce(id)
        },
      )
      setPlaying(true)
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'The stove would not light.')
    }
  }, [bounce, engine, message, volume])

  const stop = useCallback(() => {
    engine.stop()
    setPlaying(false)
    setStep(-1)
  }, [engine])

  const toggle = useCallback(() => (playing ? stop() : start()), [playing, start, stop])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return
      const t = e.target as HTMLElement | null
      if (t && (t.closest('input, textarea, select, button, [role="slider"]') || t.isContentEditable)) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])

  useEffect(() => {
    const up = () => {
      paint.current = null
    }
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  const setCell = (id: InstrumentId, s: number, on: boolean) => {
    setPattern((p) => {
      if (p[id][s] === on) return p
      const rowCopy = [...p[id]]
      rowCopy[s] = on
      return { ...p, [id]: rowCopy }
    })
    setPresetKey('')
    if (on) {
      try {
        if (!playing) engine.audition(id)
      } catch {
        /* no Web Audio: the grid still works, silently */
      }
      bounce(id)
    }
  }

  const onPadDown = (e: PointerEvent<HTMLButtonElement>, id: InstrumentId, s: number) => {
    lastPointer.current = e.pointerType
    // Mouse: toggle at once and paint while dragging. Touch and pen wait for the tap, so the grid can still scroll.
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    e.preventDefault()
    const next = !pattern[id][s]
    paint.current = next
    setCell(id, s, next)
  }
  const onPadEnter = (id: InstrumentId, s: number) => {
    if (paint.current !== null) setCell(id, s, paint.current)
  }
  const onPadClick = (e: MouseEvent<HTMLButtonElement>, id: InstrumentId, s: number) => {
    // Keyboard presses arrive as clicks with detail 0; touch taps arrive here too. Mouse presses were handled on pointerdown.
    if (e.detail === 0 || lastPointer.current !== 'mouse') setCell(id, s, !pattern[id][s])
  }

  const audition = (id: InstrumentId) => {
    try {
      engine.audition(id)
    } catch {
      message.warning('This browser has no Web Audio, so the kitchen is miming.')
    }
    bounce(id)
  }

  const toggleMute = (id: InstrumentId) => {
    const inst = INSTRUMENTS.find((i) => i.id === id)
    setMuted((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
    if (!muted.includes(id) && inst) message.info(`${inst.name} sent on a tea break.`)
  }

  const loadPreset = (key: string) => {
    const p = PRESETS.find((x) => x.key === key)
    if (!p) return
    setPattern(presetPattern(p))
    setBpm(p.bpm)
    setSwing(p.swing)
    setMuted([])
    setPresetKey(p.key)
    setReview(null)
  }

  const clear = () => {
    setPattern(emptyPattern())
    setPresetKey('')
    setReview(null)
    message.success('Counter wiped. Someone has to do it.')
  }

  const raid = () => {
    setPattern(pantryRaid(Math.floor(Math.random() * 1e9)))
    setPresetKey('')
    setReview(null)
    message.success('You raided the pantry. Found: rhythm, half a biscuit.')
  }

  const ringBell = () => {
    try {
      engine.audition('timer')
    } catch {
      /* silent bell */
    }
    bounce('timer')
    setReview(reviewLoop(pattern, bpm, swing, muted))
    setReviewNo((n) => n + 1)
  }

  const hits = countHits(pattern)
  const heat = Math.min(MOODS.length - 1, Math.floor(((bpm - 60) / 121) * MOODS.length))
  const activePreset = PRESETS.find((p) => p.key === presetKey)

  return (
    <div className="ko-page">
      <header className="ko-header">
        <a href="../../" className="ko-back">
          <HomeOutlined /> Bonkers Lab
        </a>
        <div className="ko-sign">
          <div className="ko-sign-small">The</div>
          <h1>Kitchen Orchestra</h1>
          <div className="ko-sign-sub">Loops cooked to order · Est. last Tuesday</div>
        </div>
        <div className={`ko-open ${playing ? 'lit' : ''}`} aria-live="polite">
          {playing ? 'NOW SERVING' : 'OPEN'}
        </div>
      </header>

      <main className="ko-main">
        <section className="ko-rail" aria-label="Preset loops">
          <div className="ko-rail-bar" />
          <div className="ko-tickets">
            {PRESETS.map((p, i) => (
              <button
                key={p.key}
                className={`ko-ticket ${presetKey === p.key ? 'active' : ''}`}
                style={{ '--tilt': `${(i % 2 ? 1 : -1) * (1 + i)}deg` } as CSSProperties}
                onClick={() => loadPreset(p.key)}
              >
                <span className="ko-ticket-no">Order #{String(i + 1).padStart(3, '0')}</span>
                <span className="ko-ticket-name">{p.name}</span>
                <span className="ko-ticket-meta">{p.bpm} spm · swing {p.swing}%</span>
              </button>
            ))}
          </div>
          <p className="ko-rail-blurb">{activePreset ? activePreset.blurb : 'Off-menu loop. The chef is nervous but interested.'}</p>
        </section>

        <section className="ko-counter" aria-label="The appliances">
          {INSTRUMENTS.map((inst) => (
            <Tooltip key={inst.id} title={inst.hint}>
              <button
                className={`ko-appliance ${muted.includes(inst.id) ? 'muted' : ''}`}
                style={{ '--c': inst.color } as CSSProperties}
                onClick={() => audition(inst.id)}
                aria-label={`Play the ${inst.name}`}
              >
                <div className="ko-glow" ref={(el) => { glow.current[inst.id] = el }} />
                <div className="ko-appliance-body" ref={(el) => { stage.current[inst.id] = el }}>
                  <Appliance id={inst.id} />
                </div>
                <span className="ko-appliance-name">{inst.name}</span>
                {muted.includes(inst.id) && <span className="ko-zzz">on break</span>}
              </button>
            </Tooltip>
          ))}
        </section>

        <section className="ko-stove" aria-label="Controls">
          <div className="ko-stove-left">
            <button className={`ko-power ${playing ? 'on' : ''}`} onClick={toggle} aria-pressed={playing}>
              <span className="ko-power-icon">{playing ? <PauseOutlined /> : <CaretRightFilled />}</span>
              <span>{playing ? 'Turn off hob' : 'Light the hob'}</span>
            </button>
            <div className="ko-heat">
              <span className="ko-heat-label">Heat</span>
              <span className="ko-heat-value">{MOODS[Math.max(0, heat)]}</span>
              <span className="ko-heat-bar">
                {MOODS.map((m, i) => (
                  <i key={m} className={i <= heat ? 'on' : ''} />
                ))}
              </span>
            </div>
          </div>
          <div className="ko-knobs">
            <Knob label="Tempo" value={bpm} min={60} max={180} onChange={setBpm} format={(v) => `${v} spm`} hint="Stirs per minute. Like BPM, but wetter." />
            <Knob label="Swing" value={swing} min={0} max={60} onChange={setSwing} format={(v) => `${v}%`} hint="How lazily the off-beats arrive. Sunday brunch is about 35%." />
            <Knob label="Volume" value={volume} min={0} max={100} onChange={setVolume} format={(v) => (v === 0 ? 'mime' : `${v}%`)} hint="Turn it down if the neighbours start knocking in time." />
          </div>
          <OvenWindow engine={engine} playing={playing} />
        </section>

        <section className="ko-grid-card" aria-label="Step grid">
          <div className="ko-grid-head">
            <h2>The recipe</h2>
            <div className="ko-grid-tools">
              <Button icon={<ThunderboltOutlined />} onClick={raid}>Raid the pantry</Button>
              <Button icon={<ClearOutlined />} onClick={clear}>Wipe the counter</Button>
            </div>
          </div>
          <p className="ko-grid-help">
            Tap squares to add a sound on that step. Drag with a mouse to paint. Space bar lights the hob. {hits} ingredient{hits === 1 ? '' : 's'} on the board, {bars} lap{bars === 1 ? '' : 's'} of the kitchen so far.
          </p>
          <div className="ko-grid-scroll">
            <div className="ko-grid" role="grid" aria-label="Sequencer steps">
              <div className="ko-row ko-row-head" role="row">
                <div className="ko-label" />
                {Array.from({ length: STEPS }, (_, s) => (
                  <div key={s} className={`ko-colhead ${s === step ? 'now' : ''}`}>
                    {s % 4 === 0 ? ['🥣', '🥗', '🍝', '🍰'][s / 4] : s + 1}
                  </div>
                ))}
              </div>
              {INSTRUMENTS.map((inst) => {
                const isMuted = muted.includes(inst.id)
                return (
                  <div key={inst.id} className={`ko-row ${isMuted ? 'muted' : ''}`} role="row" style={{ '--c': inst.color } as CSSProperties}>
                    <div className="ko-label">
                      <span className="ko-label-art"><Appliance id={inst.id} size={26} /></span>
                      <span className="ko-label-text">
                        <strong>{inst.name}</strong>
                        <small>{inst.section}</small>
                      </span>
                      <button className={`ko-mute ${isMuted ? 'on' : ''}`} onClick={() => toggleMute(inst.id)} aria-pressed={isMuted} aria-label={`${isMuted ? 'Unmute' : 'Mute'} ${inst.name}`}>
                        {isMuted ? 'zz' : 'M'}
                      </button>
                    </div>
                    {pattern[inst.id].map((on, s) => (
                      <button
                        key={s}
                        role="gridcell"
                        aria-pressed={on}
                        aria-label={`${inst.name} step ${s + 1}`}
                        className={`ko-pad ${on ? 'on' : ''} ${s === step ? 'now' : ''} ${s % 4 === 0 ? 'beat' : ''}`}
                        onPointerDown={(e) => onPadDown(e, inst.id, s)}
                        onPointerEnter={() => onPadEnter(inst.id, s)}
                        onClick={(e) => onPadClick(e, inst.id, s)}
                      />
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="ko-review" aria-label="Chef's review">
          <div className="ko-pass">
            <div className="ko-pass-copy">
              <h2>The pass</h2>
              <p>When your loop is ready, ring the bell. The head chef will taste it with their ears and write it up.</p>
              <Button type="primary" size="large" icon={<CoffeeOutlined />} onClick={ringBell}>
                Ring for the chef
              </Button>
            </div>
            <div className="ko-chef" aria-hidden="true">
              <div className={`ko-chef-face ${review ? (review.hats >= 3.5 ? 'happy' : review.hats >= 2 ? 'meh' : 'sad') : ''}`}>
                <div className="ko-toque" />
                <div className="ko-chef-eyes"><i /><i /></div>
                <div className="ko-moustache" />
                <div className="ko-chef-mouth" />
              </div>
            </div>
          </div>
          {review && (
            <article className="ko-slip" key={reviewNo}>
              <div className="ko-slip-top">
                <span>TABLE 4 · REVIEW #{String(reviewNo).padStart(3, '0')}</span>
                <span>{bpm} spm</span>
              </div>
              <h3>{review.dish}</h3>
              <Hats value={review.hats} />
              <p className="ko-slip-headline">“{review.headline}”</p>
              <ul>
                {review.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <p className="ko-slip-sign">— Head Chef, {review.signoff}</p>
              <div className={`ko-stamp ${review.hats >= 3 ? 'good' : 'bad'}`}>{review.hats >= 4.5 ? 'MASTERPIECE' : review.hats >= 3 ? 'SERVED' : 'SEND IT BACK'}</div>
            </article>
          )}
        </section>
      </main>

      <footer className="ko-footer">
        Kitchen Orchestra · Part of the Bonkers Lab · No soufflés fell during the making of this beat
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <AntApp>
      <Kitchen />
    </AntApp>
  )
}
