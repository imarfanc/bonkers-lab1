import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { SITES, dashboardHref, siteHref, type SiteEntry } from '../../../shared/sites'
import DashboardSwitcher from '../../../shared/DashboardSwitcher'

const GLOSSARY_HREF = `${dashboardHref('dashboard', 'classic')}#glossary`
const W = 1040
const H = 640

type Pt = [number, number]

interface LineDef {
  id: string
  name: string
  color: string
  path: Pt[]
  /** Which side of a vertical or diagonal segment the labels go: -1 left, 1 right. */
  side: -1 | 1
}

// Three routes drawn once. Stations are spread along them from SITES, so a new site just
// becomes another stop. The routes cross at three interchanges.
const X_AN: Pt = [320, 300]
const X_AW: Pt = [720, 300]
const X_NW: Pt = [440, 560]

const LINES: LineDef[] = [
  { id: 'A', name: 'Absurd Line', color: '#e8364f', path: [[90, 300], [950, 300]], side: 1 },
  { id: 'N', name: 'Nonsense Line', color: '#1f6fd6', path: [[320, 60], [320, 440], [440, 560]], side: -1 },
  { id: 'W', name: 'Whimsy Line', color: '#12a150', path: [[720, 60], [720, 440], [600, 560], [150, 560]], side: 1 },
]
const LINE_BY_ID = Object.fromEntries(LINES.map((l) => [l.id, l])) as Record<string, LineDef>

const INTERCHANGES: { at: Pt; lines: [string, string] }[] = [
  { at: X_AN, lines: ['A', 'N'] },
  { at: X_AW, lines: ['A', 'W'] },
  { at: X_NW, lines: ['N', 'W'] },
]

interface Station {
  site: SiteEntry
  x: number
  y: number
  lines: string[]
  interchange: boolean
  label: { x: number; y: number; anchor: 'start' | 'middle' | 'end' }
}

// ---------- geometry ----------

const segLen = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])
const pathLen = (p: Pt[]) => p.slice(1).reduce((sum, b, i) => sum + segLen(p[i], b), 0)

function pointAt(p: Pt[], t: number): { x: number; y: number; dx: number; dy: number } {
  let left = t
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1]
    const b = p[i]
    const len = segLen(a, b)
    if (left <= len + 1e-6 || i === p.length - 1) {
      const k = len === 0 ? 0 : Math.min(1, left / len)
      return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dx: (b[0] - a[0]) / (len || 1), dy: (b[1] - a[1]) / (len || 1) }
    }
    left -= len
  }
  const last = p[p.length - 1]
  return { x: last[0], y: last[1], dx: 1, dy: 0 }
}

/** How far along a path a point lies (the point must sit on it). */
function tOf(p: Pt[], q: Pt): number {
  let acc = 0
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1]
    const b = p[i]
    const len = segLen(a, b)
    const d = segLen(a, q) + segLen(q, b) - len
    if (Math.abs(d) < 0.5) return acc + segLen(a, q)
    acc += len
  }
  return 0
}

/** Share out `total` items in proportion to weights, largest remainder first. */
function apportion(weights: number[], total: number): number[] {
  const sum = weights.reduce((a, b) => a + b, 0)
  if (sum === 0 || total === 0) return weights.map(() => 0)
  const exact = weights.map((w) => (w / sum) * total)
  const out = exact.map(Math.floor)
  let left = total - out.reduce((a, b) => a + b, 0)
  const order = exact.map((e, i) => ({ i, r: e - Math.floor(e) })).sort((a, b) => b.r - a.r)
  for (const { i } of order) {
    if (left <= 0) break
    out[i]++
    left--
  }
  return out
}

function labelFor(line: LineDef, x: number, y: number, dx: number, dy: number): Station['label'] {
  if (Math.abs(dx) > Math.abs(dy)) return { x, y: y + 30, anchor: 'middle' }
  return line.side < 0 ? { x: x - 16, y: y + 5, anchor: 'end' } : { x: x + 16, y: y + 5, anchor: 'start' }
}

function layout(sites: SiteEntry[]): Station[] {
  const stations: Station[] = []
  const hubs = INTERCHANGES.slice(0, Math.min(INTERCHANGES.length, sites.length))
  hubs.forEach((h, i) => {
    const [x, y] = h.at
    const label: Station['label'] =
      i === 0 ? { x: x - 16, y: y - 16, anchor: 'end' } : i === 1 ? { x: x + 16, y: y - 16, anchor: 'start' } : { x, y: y + 34, anchor: 'middle' }
    stations.push({ site: sites[i], x, y, lines: [...h.lines], interchange: true, label })
  })

  const rest = sites.slice(hubs.length)
  const perLine = apportion(LINES.map((l) => pathLen(l.path)), rest.length)
  let cursor = 0

  LINES.forEach((line, li) => {
    const mine = rest.slice(cursor, cursor + perLine[li])
    cursor += perLine[li]
    const L = pathLen(line.path)
    const fixed = hubs.filter((h) => h.lines.includes(line.id)).map((h) => tOf(line.path, h.at)).sort((a, b) => a - b)
    const bounds = [0, ...fixed, L]
    const segs = bounds.slice(1).map((end, i) => ({
      t0: bounds[i],
      t1: end,
      startFixed: i > 0,
      endFixed: i < bounds.length - 2,
    }))
    const counts = apportion(segs.map((s) => s.t1 - s.t0), mine.length)
    let k = 0
    segs.forEach((seg, si) => {
      const m = counts[si]
      const a = seg.startFixed ? 1 : 0
      const b = seg.endFixed ? 1 : 0
      const gaps = m - 1 + a + b
      for (let j = 0; j < m; j++) {
        const t = gaps <= 0 ? (seg.t0 + seg.t1) / 2 : seg.t0 + ((seg.t1 - seg.t0) * (j + a)) / gaps
        const pt = pointAt(line.path, t)
        stations.push({
          site: mine[k++],
          x: pt.x,
          y: pt.y,
          lines: [line.id],
          interchange: false,
          label: labelFor(line, pt.x, pt.y, pt.dx, pt.dy),
        })
      }
    })
  })
  return stations
}

/** Stations of one line in travel order. */
function stopsOf(line: LineDef, stations: Station[]): Station[] {
  return stations
    .filter((s) => s.lines.includes(line.id))
    .map((s) => ({ s, t: tOf(line.path, [s.x, s.y]) }))
    .sort((a, b) => a.t - b.t)
    .map((x) => x.s)
}

function hash(s: string): number {
  let h = 2166136261
  for (const ch of s) {
    h ^= ch.codePointAt(0) ?? 0
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const fmtDue = (sec: number) => (sec < 20 ? 'Boarding' : sec < 60 ? `${Math.floor(sec)} s` : `${Math.floor(sec / 60)} min`)
const two = (n: number) => String(n).padStart(2, '0')

// ---------- page ----------

export default function App() {
  const stations = useMemo(() => layout(SITES), [])
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const hoverTimer = useRef<number | undefined>(undefined)
  const pointerType = useRef('mouse')

  // A short grace period lets the pointer travel from a station to its card.
  const hoverIn = (slug: string) => {
    window.clearTimeout(hoverTimer.current)
    setHovered(slug)
  }
  const hoverOut = () => {
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => setHovered(null), 280)
  }
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null)
        setHovered(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const activeSlug = hovered ?? selected
  const active = stations.find((s) => s.site.slug === activeSlug) ?? null

  // Each site gets its own train every few minutes. Due times come from the clock, so they tick.
  const departures = useMemo(() => {
    const secs = now / 1000
    return stations
      .map((st) => {
        const h = hash(st.site.slug)
        const period = 150 + (h % 420)
        const due = period - ((secs + (h >>> 9)) % period)
        const lineId = st.lines[(Math.floor((secs + (h >>> 9)) / period) + h) % st.lines.length]
        return { st, due, line: LINE_BY_ID[lineId], platform: 1 + (h % 6) }
      })
      .sort((a, b) => a.due - b.due)
      .slice(0, 6)
  }, [now, stations])

  const clock = new Date(now)
  const clockText = `${two(clock.getHours())}:${two(clock.getMinutes())}:${two(clock.getSeconds())}`

  const cardStyle: CSSProperties | undefined = active
    ? {
        left: `${(active.x / W) * 100}%`,
        top: `${(active.y / H) * 100}%`,
        transform: `translate(${active.x > W * 0.6 ? 'calc(-100% - 18px)' : '18px'}, ${active.y > H * 0.55 ? 'calc(-100% - 10px)' : '10px'})`,
      }
    : undefined

  return (
    <div className="transit">
      <header className="authority">
        <div className="roundel" aria-hidden="true"><span>BL</span></div>
        <div>
          <h1>Bonkers Lab Transit</h1>
          <p>Network map · {SITES.length} stations · {LINES.length} lines · Mind the gap</p>
        </div>
        <a className="help-desk" href={GLOSSARY_HREF}>ⓘ Glossary</a>
      </header>

      <section className="board" aria-label="Departures">
        <div className="board-head">
          <span>Departures</span>
          <span className="board-clock">{clockText}</span>
        </div>
        <ol>
          {departures.map(({ st, due, line, platform }) => (
            <li key={st.site.slug}>
              <span className="b-line" style={{ background: line.color }}>{line.id}</span>
              <a className="b-dest" href={siteHref('dashboard', st.site.slug)}>
                <span className="b-dot" style={{ background: st.site.colors[1], boxShadow: `0 0 0 2px ${st.site.colors[0]}` }} />
                {st.site.name}
              </a>
              <span className="b-plat">Plat {platform}</span>
              <span className={`b-due${due < 20 ? ' now' : ''}`}>{fmtDue(due)}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="map-wrap" aria-label="Network map">
        <div className="map-scroll">
          <div className="map">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of the Bonkers Lab transit network">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M40 0H0V40" fill="none" stroke="#e7e2d6" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width={W} height={H} fill="url(#grid)" />
              <path d="M0 610 C 200 590, 380 630, 560 605 S 900 590, 1040 612 V640 H0Z" fill="#cfe6f2" />
              <text x="840" y="630" className="water">River Gibberish</text>
              <rect x="840" y="120" width="140" height="90" rx="10" fill="#dcefd8" />
              <text x="910" y="170" className="park" textAnchor="middle">Pigeon Park</text>

              {LINES.map((l) => (
                <polyline key={l.id} points={l.path.map((p) => p.join(',')).join(' ')} fill="none" stroke={l.color} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
              ))}

              {stations.map((st) => {
                const on = st.site.slug === activeSlug
                const href = siteHref('dashboard', st.site.slug)
                return (
                  <a
                    key={st.site.slug}
                    href={href}
                    className={`station${on ? ' on' : ''}${st.interchange ? ' hub' : ''}`}
                    aria-label={`${st.site.name} station, ${st.lines.map((id) => LINE_BY_ID[id].name).join(' and ')}`}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') hoverIn(st.site.slug)
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse') hoverOut()
                    }}
                    onPointerDown={(e) => {
                      pointerType.current = e.pointerType
                    }}
                    onFocus={() => setSelected(st.site.slug)}
                    onClick={(e) => {
                      // A mouse click or Enter boards at once (the card was already showing).
                      // On a touch screen the first tap shows the card and the second boards.
                      const touch = e.detail !== 0 && pointerType.current !== 'mouse'
                      pointerType.current = 'mouse'
                      if (touch && selected !== st.site.slug) {
                        e.preventDefault()
                        setSelected(st.site.slug)
                      }
                    }}
                  >
                    <circle cx={st.x} cy={st.y} r="26" fill="transparent" />
                    {st.interchange ? (
                      <>
                        <circle cx={st.x} cy={st.y} r="15" fill="#fff" stroke="#111" strokeWidth="5" />
                        <circle cx={st.x} cy={st.y} r="6" fill={st.site.colors[1]} />
                      </>
                    ) : (
                      <circle cx={st.x} cy={st.y} r="9" fill="#fff" stroke={LINE_BY_ID[st.lines[0]].color} strokeWidth="5" />
                    )}
                    <text x={st.label.x} y={st.label.y} textAnchor={st.label.anchor} className="st-label">
                      {st.site.name}
                    </text>
                  </a>
                )
              })}

              {LINES.map((l) => {
                const [x, y] = l.path[0]
                return (
                  <g key={`${l.id}-badge`} transform={`translate(${x}, ${y - 34})`}>
                    <rect x="-15" y="-13" width="30" height="26" rx="6" fill={l.color} />
                    <text textAnchor="middle" y="6" className="badge">{l.id}</text>
                  </g>
                )
              })}
            </svg>

            {active && (
              <div
                className="card"
                style={cardStyle}
                role="dialog"
                aria-label={`${active.site.name} station`}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') hoverIn(active.site.slug)
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') hoverOut()
                }}
              >
                <div className="card-top" style={{ background: `linear-gradient(120deg, ${active.site.colors[0]}, ${active.site.colors[1]})` }}>
                  <span className="card-emoji">{active.site.emoji}</span>
                  <button type="button" className="card-x" aria-label="Close" onClick={() => { setSelected(null); setHovered(null) }}>×</button>
                </div>
                <div className="card-body">
                  <div className="card-lines">
                    {active.lines.map((id) => (
                      <span key={id} style={{ background: LINE_BY_ID[id].color }}>{LINE_BY_ID[id].name}</span>
                    ))}
                    {active.interchange && <span className="ic">Interchange</span>}
                  </div>
                  <h2>{active.site.name}</h2>
                  <p className="card-tag">{active.site.tagline}</p>
                  <p>{active.site.pitch}</p>
                  <a className="board-btn" href={siteHref('dashboard', active.site.slug)}>Board ▸</a>
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="map-hint">Hover or tap a station. Tap again or press Board to ride.</p>
      </section>

      <section className="index" aria-label="Station index">
        {LINES.map((l) => (
          <div key={l.id} className="index-line">
            <h3><span style={{ background: l.color }}>{l.id}</span>{l.name}</h3>
            <ol style={{ '--line': l.color } as CSSProperties}>
              {stopsOf(l, stations).map((st) => (
                <li key={st.site.slug}>
                  <button type="button" className={st.site.slug === activeSlug ? 'on' : ''} onClick={() => setSelected(st.site.slug)}>
                    <i className={st.interchange ? 'hub' : ''} />
                    {st.site.emoji} {st.site.name}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <DashboardSwitcher from="dashboard" current="subway" />
    </div>
  )
}
