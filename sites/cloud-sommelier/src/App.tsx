import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { App as AntApp, Button, Empty, Modal, Popconfirm, Progress, Rate, Segmented, Slider, Statistic, Switch, Tag, Tooltip } from 'antd'
import { ClockCircleOutlined, DeleteOutlined, ExperimentOutlined, HomeOutlined, InboxOutlined } from '@ant-design/icons'
import SkyCanvas, { type SkyControls, type TastedCloud } from './SkyCanvas'
import { PRETENSION, WEATHER_NOTES, clockLabel, hourName, ratingReaction, tasting, type Genes, type Notes, type Weather } from './clouds'
import { renderThumbnail } from './sky'

interface Bottle {
  key: string
  seed: number
  genes: Genes
  notes: Notes
  stars: number
  thumb: string
  savedAt: number
  hour: number
  weather: Weather
}

const CELLAR_KEY = 'cloud-sommelier-cellar-v1'
const CELLAR_SIZE = 24

const MISSES = [
  'That is sky. Gaston does not taste sky. Not in public, anyway.',
  'You have clicked on nothing. Gaston calls this \u201cthe negative space\u201d and charges extra for it.',
  'Empty air. Crisp, though. Notes of absence.',
  'Missed. Aim for the fluffy part.',
]

const WEATHER_OPTIONS: { label: string; value: Weather }[] = [
  { label: '☀️ Fair', value: 'fair' },
  { label: '🌬️ Breezy', value: 'breezy' },
  { label: '☁️ Overcast', value: 'overcast' },
  { label: '🌦️ Drizzle', value: 'drizzle' },
]

function loadCellar(): Bottle[] {
  try {
    const raw = localStorage.getItem(CELLAR_KEY)
    const data: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(data)) return []
    return data.filter((b): b is Bottle => typeof b === 'object' && b !== null && typeof (b as Bottle).seed === 'number' && typeof (b as Bottle).notes === 'object').slice(0, CELLAR_SIZE)
  } catch {
    return []
  }
}

function Radar({ genes }: { genes: Genes }) {
  const axes: [string, number][] = [
    ['Body', genes.density],
    ['Altitude', genes.altitude],
    ['Wisp', genes.wispiness],
    ['Heft', genes.size],
    ['Lumps', genes.lumpiness],
  ]
  const R = 52
  const cx = 80
  const cy = 76
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i / axes.length) * Math.PI * 2
    return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v] as const
  }
  const ring = (v: number) => axes.map((_, i) => pt(i, v).join(',')).join(' ')
  const shape = axes.map(([, v], i) => pt(i, 0.12 + v * 0.88).join(',')).join(' ')
  return (
    <svg className="radar" viewBox="0 0 160 156" role="img" aria-label="Tasting wheel">
      {[0.33, 0.66, 1].map((v) => (
        <polygon key={v} points={ring(v)} className="radar-ring" />
      ))}
      {axes.map(([label], i) => {
        const [x, y] = pt(i, 1)
        const [lx, ly] = pt(i, 1.28)
        return (
          <g key={label}>
            <line x1={cx} y1={cy} x2={x} y2={y} className="radar-ring" />
            <text x={lx} y={ly + 4} textAnchor="middle" className="radar-label">
              {label}
            </text>
          </g>
        )
      })}
      <polygon points={shape} className="radar-shape" />
    </svg>
  )
}

function NoteRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="note-row">
      <div className="note-label">{label}</div>
      <div className="note-text">{children}</div>
    </div>
  )
}

function NotesBody({ notes, genes }: { notes: Notes; genes: Genes }) {
  return (
    <div className="menu-body">
      <div className="notes">
        <NoteRow label="Nose">{notes.nose}</NoteRow>
        <NoteRow label="Palate">{notes.palate}</NoteRow>
        <NoteRow label="Finish">{notes.finish}</NoteRow>
        <NoteRow label="Structure">{notes.structure}</NoteRow>
        <NoteRow label="Pairing">{notes.pairing}</NoteRow>
        <NoteRow label="Service">{notes.serve}</NoteRow>
        {notes.reflection && (
          <blockquote className="reflection">
            {notes.reflection}
            <cite>Gaston, staring out of a window</cite>
          </blockquote>
        )}
      </div>
      <aside className="score-col">
        <div className="points">
          <span>{notes.points}</span>
          <small>pts</small>
        </div>
        <div className="verdict">{notes.verdict}</div>
        <Radar genes={genes} />
        <div className="drizzle">
          <span>Drizzle risk</span>
          <Progress percent={notes.drizzleRisk} size="small" strokeColor="#5b7fa6" railColor="rgba(91,127,166,0.15)" />
        </div>
      </aside>
    </div>
  )
}

function Gaston() {
  return (
    <div className="gaston" aria-hidden="true">
      <div className="gaston-face">🧐</div>
      <div className="gaston-glass">🍷</div>
    </div>
  )
}

export default function App() {
  const { message } = AntApp.useApp()
  const [hour, setHour] = useState(15.5)
  const [autoTime, setAutoTime] = useState(false)
  const [weather, setWeather] = useState<Weather>('fair')
  const [pretension, setPretension] = useState(3)
  const [tasted, setTasted] = useState<TastedCloud | null>(null)
  const [tastingNo, setTastingNo] = useState(0)
  const [stars, setStars] = useState(0)
  const [cellar, setCellar] = useState<Bottle[]>(loadCellar)
  const [open, setOpen] = useState<Bottle | null>(null)
  const controls = useRef<SkyControls | null>(null)
  const missIdx = useRef(0)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      localStorage.setItem(CELLAR_KEY, JSON.stringify(cellar))
    } catch {
      // A full cellar in storage: the bottles still live in memory for now.
    }
  }, [cellar])

  useEffect(() => {
    if (!autoTime) return
    const id = window.setInterval(() => setHour((h) => (h + 0.01) % 24), 100)
    return () => window.clearInterval(id)
  }, [autoTime])

  const notes = useMemo(() => (tasted ? tasting(tasted.genes, pretension) : null), [tasted, pretension])
  const alreadySaved = tasted ? cellar.some((b) => b.seed === tasted.genes.seed) : false

  const tastedId = useRef<number | null>(null)
  const onTaste = useCallback((c: TastedCloud) => {
    if (tastedId.current !== c.id) {
      tastedId.current = c.id
      setStars(0)
      setTastingNo((n) => n + 1)
    }
    setTasted(c)
    if (window.matchMedia('(max-width: 900px)').matches) {
      window.setTimeout(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    }
  }, [])

  const onMiss = useCallback(() => {
    message.open({ type: 'info', content: MISSES[missIdx.current++ % MISSES.length], icon: <span className="msg-icon">🍷</span> })
  }, [message])

  const save = () => {
    if (!tasted || !notes) return
    if (alreadySaved) {
      message.info('Already in the cellar. Gaston does not double-bottle.')
      return
    }
    if (cellar.length >= CELLAR_SIZE) {
      message.warning(`The cellar holds ${CELLAR_SIZE} bottles. It is a small cellar. It is mostly sky. Pour one out first.`)
      return
    }
    const bottle: Bottle = { key: `${tasted.genes.seed}-${Date.now()}`, seed: tasted.genes.seed, genes: tasted.genes, notes, stars, thumb: renderThumbnail(tasted.genes, hour, weather), savedAt: Date.now(), hour, weather }
    setCellar((c) => [bottle, ...c])
    message.success(`${notes.name} has been laid down in the cellar. It will not age. It will, however, sit there.`)
  }

  const remove = (b: Bottle) => {
    setCellar((c) => c.filter((x) => x.key !== b.key))
    setOpen(null)
    message.info('Poured out. The cloud has been returned to the sky, slightly offended.')
  }

  const avgStars = cellar.filter((b) => b.stars > 0)
  const avg = avgStars.length ? avgStars.reduce((s, b) => s + b.stars, 0) / avgStars.length : 0
  const avgPts = cellar.length ? cellar.reduce((s, b) => s + b.notes.points, 0) / cellar.length : 0

  return (
    <div className="cs-page">
      <section className="hero">
        <SkyCanvas hour={hour} weather={weather} selectedId={tasted?.id ?? null} onTaste={onTaste} onMiss={onMiss} controls={controls} />
        <header className="hero-top">
          <div className="brand">
            <div className="crest" aria-hidden="true">
              ☁
            </div>
            <div>
              <h1>Cloud Sommelier</h1>
              <p>Tasting notes for clouds, by Maître Gaston Nébuleux, Master of Vapour</p>
            </div>
          </div>
          <a className="lab-link" href="../../">
            <HomeOutlined /> Bonkers Lab
          </a>
        </header>
        <div className="hero-hint">Click a cloud to taste it. Wave or drag across the sky to swirl it.</div>
      </section>

      <section className="sky-controls" aria-label="Sky controls">
        <div className="ctl ctl-time">
          <div className="ctl-label">
            <ClockCircleOutlined /> {clockLabel(hour)} <em>· {hourName(hour)}</em>
          </div>
          <Slider min={0} max={24} step={0.25} value={hour} onChange={(v) => setHour(v % 24)} tooltip={{ formatter: (v) => (v === undefined ? '' : clockLabel(v)) }} aria-label="Time of day" />
          <label className="ctl-switch">
            <Switch size="small" checked={autoTime} onChange={setAutoTime} /> Let time pass
          </label>
        </div>
        <div className="ctl ctl-weather">
          <div className="ctl-label">Today’s sky</div>
          <Segmented options={WEATHER_OPTIONS} value={weather} onChange={(v) => setWeather(v)} />
          <div className="ctl-note">{WEATHER_NOTES[weather]}</div>
        </div>
        <div className="ctl ctl-go">
          <Button type="primary" size="large" icon={<ExperimentOutlined />} onClick={() => controls.current?.tasteRandom()}>
            Taste one for me
          </Button>
          <div className="ctl-note">For those who would rather point with a button.</div>
        </div>
      </section>

      <main className="cs-main">
        <section className="tasting" ref={cardRef}>
          {!tasted || !notes ? (
            <div className="menu-card waiting">
              <Gaston />
              <h2>Gaston is waiting</h2>
              <p>Click any cloud in the sky above. He has been sniffing the air for some time and it is starting to get awkward.</p>
              <p className="small">Every note is written from the cloud’s actual shape: how dense it is, how high it floats, how wispy it gets. No two clouds taste alike, mostly because they are all air.</p>
            </div>
          ) : (
            <article className="menu-card" key={tasted.id}>
              <div className="menu-head">
                <div className="kicker">
                  Tasting no. {tastingNo} · <em>{notes.family.latin}</em>
                </div>
                <h2>{notes.name}</h2>
                <div className="translation">({notes.translation})</div>
                <div className="meta">
                  <Tag className="tag-wine">Vintage {notes.vintage}</Tag>
                  <Tag className="tag-sky">{notes.region}</Tag>
                  <Tooltip title={notes.family.quip}>
                    <Tag className="tag-plain">{notes.family.family}</Tag>
                  </Tooltip>
                </div>
                <p className="aside">{notes.vintageAside}</p>
              </div>
              <NotesBody notes={notes} genes={tasted.genes} />
              <div className="menu-foot">
                <div className="pretension">
                  <div className="ctl-label">
                    Pretension: <strong>{PRETENSION[pretension - 1]}</strong>
                  </div>
                  <Slider min={1} max={5} step={1} value={pretension} onChange={setPretension} tooltip={{ formatter: (v) => (v ? PRETENSION[v - 1] : '') }} aria-label="Pretension" />
                </div>
                <div className="your-verdict">
                  <div className="ctl-label">Your verdict</div>
                  <Rate character="☁" value={stars} onChange={setStars} className="cloud-rate" />
                  <div className="reaction">{ratingReaction(stars, notes.points)}</div>
                </div>
                <Button type="primary" size="large" icon={<InboxOutlined />} onClick={save} disabled={alreadySaved}>
                  {alreadySaved ? 'In the cellar' : 'Save to cellar'}
                </Button>
              </div>
            </article>
          )}
        </section>

        <section className="cellar">
          <div className="cellar-head">
            <h2>The Cellar</h2>
            <p>Clouds you have laid down. They do not age. They do not improve. They are, however, yours.</p>
          </div>
          <div className="cellar-stats">
            <Statistic title="Bottles" value={cellar.length} suffix={`/ ${CELLAR_SIZE}`} styles={{ content: { fontFamily: 'inherit', color: '#5a1a30' } }} />
            <Statistic title="Your average" value={avg ? avg.toFixed(1) : '—'} suffix={avg ? '☁' : ''} styles={{ content: { fontFamily: 'inherit', color: '#5a1a30' } }} />
            <Statistic title="Gaston’s average" value={avgPts ? Math.round(avgPts) : '—'} suffix={avgPts ? 'pts' : ''} styles={{ content: { fontFamily: 'inherit', color: '#5a1a30' } }} />
          </div>
          {cellar.length === 0 ? (
            <Empty image={<div className="empty-rack">🍾</div>} description="The cellar is empty. Gaston finds this very sad, and also very clean." />
          ) : (
            <div className="rack">
              {cellar.map((b) => (
                <button key={b.key} className="bottle" onClick={() => setOpen(b)}>
                  <span className="bottle-pic">
                    <img src={b.thumb} alt="" />
                  </span>
                  <span className="bottle-label">
                    <span className="bottle-name">{b.notes.name}</span>
                    <span className="bottle-meta">
                      {b.notes.vintage} · {b.notes.points} pts
                    </span>
                    <span className="bottle-stars">{b.stars ? '☁'.repeat(b.stars) : 'unrated'}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
          <p className="cellar-value">Estimated cellar value: priceless. Legally: nothing. You cannot sell a cloud. We checked.</p>
        </section>
      </main>

      <Modal open={open !== null} onCancel={() => setOpen(null)} footer={null} width={760} destroyOnHidden className="bottle-modal" title={open?.notes.name}>
        {open && (
          <div className="menu-card in-modal">
            <img className="modal-pic" src={open.thumb} alt={`A painting of ${open.notes.name}`} />
            <div className="meta">
              <Tag className="tag-wine">Vintage {open.notes.vintage}</Tag>
              <Tag className="tag-sky">{open.notes.region}</Tag>
              <Tag className="tag-plain">{open.notes.family.family}</Tag>
              <Tag className="tag-plain">
                Tasted at {clockLabel(open.hour)}, {open.weather}
              </Tag>
            </div>
            <NotesBody notes={open.notes} genes={open.genes} />
            <div className="modal-foot">
              <span>
                Your verdict: {open.stars ? '☁'.repeat(open.stars) : 'you did not say'}
              </span>
              <Popconfirm title="Pour it out?" description="This cloud will be returned to the sky." okText="Pour it out" cancelText="Keep it" onConfirm={() => remove(open)}>
                <Button danger icon={<DeleteOutlined />}>
                  Pour out
                </Button>
              </Popconfirm>
            </div>
          </div>
        )}
      </Modal>

      <footer className="cs-footer">Cloud Sommelier · Part of the Bonkers Lab · No clouds were harmed. Several were judged.</footer>
    </div>
  )
}
