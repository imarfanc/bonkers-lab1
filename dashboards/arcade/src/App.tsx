import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { SITES, dashboardHref, siteHref, type SiteEntry } from '../../../shared/sites'
import DashboardSwitcher from '../../../shared/DashboardSwitcher'

const GLOSSARY_HREF = `${dashboardHref('dashboard', 'classic')}#glossary`
const IDLE_MS = 9000
const STAT_NAMES = ['SPEED', 'CHAOS', 'SILLY', 'LORE'] as const

// ---------- small helpers ----------

function hash(s: string): number {
  let h = 2166136261
  for (const ch of s) {
    h ^= ch.codePointAt(0) ?? 0
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function rgb(hex: string): [number, number, number] {
  const s = hex.replace('#', '')
  const full = s.length === 3 ? s.split('').map((c) => c + c).join('') : s
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((c) => {
    const x = c / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function mix(a: string, b: string, t: number): string {
  const ca = rgb(a)
  const cb = rgb(b)
  return `#${ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`
}

/** The brighter of a site's two colors, lifted until it glows on black. */
function neon(site: SiteEntry): string {
  const [a, b] = site.colors
  const pick = luminance(a) > luminance(b) ? a : b
  const l = luminance(pick)
  return l < 0.3 ? mix(pick, '#ffffff', 0.45 - l) : pick
}

const pad = (n: number, w: number) => String(n).padStart(w, '0')
const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'ST' : n % 10 === 2 && n !== 12 ? 'ND' : n % 10 === 3 && n !== 13 ? 'RD' : 'TH'}`

function initials(name: string): string {
  const words = name.toUpperCase().split(/\s+/).filter(Boolean)
  const firsts = words.map((w) => w.replace(/[^A-Z]/g, '')[0] ?? '').join('')
  const letters = name.toUpperCase().replace(/[^A-Z]/g, '')
  return (firsts + letters.slice(1) + 'AAA').slice(0, 3)
}

const scoreOf = (s: SiteEntry) => ((hash(`${s.slug}:score`) % 90000) + 10000) * 10
const statsOf = (s: SiteEntry) => STAT_NAMES.map((name, i) => ({ name, value: 3 + ((hash(s.slug) >>> (i * 6)) % 8) }))

function siteVars(s: SiteEntry): CSSProperties {
  return { '--c0': s.colors[0], '--c1': s.colors[1], '--neon': neon(s) } as CSSProperties
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ---------- pieces ----------

function TypedText({ text }: { text: string }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? text.length : 0))
  useEffect(() => {
    if (shown >= text.length) return
    const id = window.setTimeout(() => setShown((v) => Math.min(text.length, v + 2)), 16)
    return () => window.clearTimeout(id)
  }, [shown, text])
  return (
    <p className="sp-pitch">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, shown)}</span>
      <span className="caret" aria-hidden="true">▌</span>
    </p>
  )
}

// ---------- page ----------

export default function App() {
  const [sel, setSel] = useState(0)
  const [credits, setCredits] = useState(0)
  const [attract, setAttract] = useState(false)
  const [launching, setLaunching] = useState<number | null>(null)

  const gridRef = useRef<HTMLDivElement>(null)
  const tileRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const selRef = useRef(0)
  const lastInput = useRef(0)
  const launchTimer = useRef<number | undefined>(undefined)
  const downRef = useRef<{ i: number; wasSelected: boolean; touch: boolean } | null>(null)

  useEffect(() => {
    selRef.current = sel
  }, [sel])

  const board = useMemo(
    () => SITES.map((s) => ({ s, score: scoreOf(s), who: initials(s.name) })).sort((a, b) => b.score - a.score),
    [],
  )

  const launch = (i: number) => {
    if (launchTimer.current !== undefined) return
    const site = SITES[i]
    if (!site) return
    setSel(i)
    setLaunching(i)
    launchTimer.current = window.setTimeout(() => {
      window.location.href = siteHref('dashboard', site.slug)
    }, 700)
  }
  const launchRef = useRef(launch)
  useEffect(() => {
    launchRef.current = launch
  })

  // Clear the launch screen if the visitor comes back with the Back button.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return
      window.clearTimeout(launchTimer.current)
      launchTimer.current = undefined
      setLaunching(null)
    }
    window.addEventListener('pageshow', onShow)
    return () => {
      window.removeEventListener('pageshow', onShow)
      window.clearTimeout(launchTimer.current)
    }
  }, [])

  // Attract mode: after a while with no input, the selection cycles by itself.
  useEffect(() => {
    lastInput.current = Date.now()
    const wake = () => {
      lastInput.current = Date.now()
      setAttract(false)
    }
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const
    events.forEach((ev) => window.addEventListener(ev, wake, { passive: true }))
    const id = window.setInterval(() => {
      if (prefersReducedMotion() || launchTimer.current !== undefined) return
      if (Date.now() - lastInput.current < IDLE_MS) return
      setAttract(true)
      setSel((s) => (s + 1) % SITES.length)
    }, 1800)
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, wake))
      window.clearInterval(id)
    }
  }, [])

  // Arrow keys move, Enter or Space starts, C inserts a coin.
  useEffect(() => {
    const columns = () => {
      const g = gridRef.current
      if (!g) return 1
      return Math.max(1, getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const n = SITES.length
      if (n === 0) return
      const c = columns()
      const cur = selRef.current
      let next = cur
      switch (e.key) {
        case 'ArrowRight':
          next = (cur + 1) % n
          break
        case 'ArrowLeft':
          next = (cur - 1 + n) % n
          break
        case 'ArrowDown':
          next = cur + c < n ? cur + c : cur % c
          break
        case 'ArrowUp': {
          const col = cur % c
          next = cur - c >= 0 ? cur - c : col + c * Math.floor((n - 1 - col) / c)
          break
        }
        case 'Enter':
        case ' ': {
          // A focused link or button handles its own Enter.
          if (e.target instanceof Element && e.target.closest('a, button')) return
          e.preventDefault()
          launchRef.current(cur)
          return
        }
        case 'c':
        case 'C':
          setCredits((v) => Math.min(99, v + 1))
          return
        default:
          return
      }
      e.preventDefault()
      setSel(next)
      const tile = tileRefs.current[next]
      tile?.focus({ preventScroll: true })
      tile?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const onTileDown = (e: PointerEvent<HTMLAnchorElement>, i: number) => {
    downRef.current = { i, wasSelected: selRef.current === i, touch: e.pointerType !== 'mouse' }
  }

  const onTileClick = (e: MouseEvent<HTMLAnchorElement>, i: number) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return // let new-tab clicks through
    e.preventDefault()
    const down = downRef.current
    downRef.current = null
    // On touch screens, the first tap picks a game and the second starts it.
    if (down && down.i === i && down.touch && !down.wasSelected) {
      setSel(i)
      return
    }
    launch(i)
  }

  const site = SITES[sel] ?? SITES[0]
  const top = board[0]

  return (
    <div className={`arcade${attract ? ' is-attract' : ''}`}>
      <div className="floor" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />

      <header className="top">
        <div className="hud">
          <span>1P <b>{pad(site ? scoreOf(site) : 0, 7)}</b></span>
          <span>HI-SCORE <b>{pad(top?.score ?? 0, 7)}</b></span>
          <span>CREDITS <b>{pad(credits, 2)}</b></span>
        </div>
        <h1 className="logo" aria-label="The Bonkers Lab Arcade">
          <span className="logo-1">BONKERS</span>
          <span className="logo-2">LAB ARCADE</span>
        </h1>
        <p className="select-title">{attract ? '- DEMO PLAY -' : `SELECT YOUR GAME · ${SITES.length} IN STOCK`}</p>
      </header>

      <main className="stage">
        {site && (
          <aside className="spotlight" style={siteVars(site)} aria-live={attract ? "off" : "polite"}>
            <div className="sp-head">
              <div className="sp-portrait"><span>{site.emoji}</span></div>
              <div>
                <div className="sp-no">GAME {pad(site.number, 2)}</div>
                <h2 className="sp-name">{site.name}</h2>
                <div className="sp-tagline">{site.tagline}</div>
              </div>
            </div>
            <TypedText key={site.slug} text={site.pitch} />
            <dl className="sp-stats">
              {statsOf(site).map((st) => (
                <div key={st.name}>
                  <dt>{st.name}</dt>
                  <dd aria-label={`${st.value} of 10`}>
                    {Array.from({ length: 10 }, (_, k) => (
                      <i key={k} className={k < st.value ? 'on' : ''} />
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="sp-tags">
              {site.tags.map((t) => <span key={t}>{t}</span>)}
            </div>
            <a className="start" href={siteHref('dashboard', site.slug)} onClick={(e) => { if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); launch(sel) } }}>
              ▶ {credits > 0 ? 'PRESS START' : 'FREE PLAY · START'}
            </a>
          </aside>
        )}

        <div className="cabinets" ref={gridRef}>
          {SITES.map((s, i) => (
            <a
              key={s.slug}
              ref={(el) => {
                tileRefs.current[i] = el
              }}
              href={siteHref('dashboard', s.slug)}
              className={`cab${i === sel ? ' is-sel' : ''}${launching === i ? ' is-launch' : ''}`}
              style={siteVars(s)}
              aria-label={`Game ${s.number}: ${s.name}. ${s.tagline}`}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setSel(i)
              }}
              onPointerDown={(e) => onTileDown(e, i)}
              onFocus={() => setSel(i)}
              onClick={(e) => onTileClick(e, i)}
            >
              <span className="cab-marquee">{s.name}</span>
              <span className="cab-screen">
                <span className="cab-emoji">{s.emoji}</span>
              </span>
              <span className="cab-panel">
                <i className="stick" />
                <i className="btn" />
                <i className="btn" />
                <span className="cab-no">P{pad(s.number, 2)}</span>
              </span>
              {i === sel && <span className="cab-arrow" aria-hidden="true">▼</span>}
            </a>
          ))}
        </div>
      </main>

      <section className="coin-row">
        <button type="button" className="coin" onClick={() => setCredits((v) => Math.min(99, v + 1))}>
          {credits > 0 ? `CREDIT ${pad(credits, 2)} · INSERT ANOTHER` : 'INSERT COIN'}
        </button>
        <p className="hint">
          <span className="hint-keys">← → ↑ ↓ MOVE · ENTER START · C COIN</span>
          <span className="hint-touch">TAP TO PICK · TAP AGAIN TO START</span>
        </p>
      </section>

      <section className="scores" aria-label="High scores">
        <h2 className="scores-title">★ HIGH SCORES ★</h2>
        <ol>
          {board.map(({ s, score, who }, rank) => (
            <li key={s.slug} style={siteVars(s)}>
              <a href={siteHref('dashboard', s.slug)}>
                <span className="r">{ordinal(rank + 1)}</span>
                <span className="w">{who}</span>
                <span className="sc">{pad(score, 7)}</span>
                <span className="g">{s.emoji} {s.name}</span>
              </a>
            </li>
          ))}
        </ol>
        <p className="footer-links">
          <a href={GLOSSARY_HREF}>HOW TO PLAY (GLOSSARY)</a>
          <span> · © BONKERS LAB · ALL RIGHTS RIDICULOUS</span>
        </p>
      </section>

      {launching !== null && SITES[launching] && (
        <div className="launch" style={siteVars(SITES[launching])} role="status">
          <div className="launch-emoji">{SITES[launching].emoji}</div>
          <div className="launch-text">PLAYER 1 READY</div>
          <div className="launch-sub">LOADING {SITES[launching].name.toUpperCase()}…</div>
        </div>
      )}

      <DashboardSwitcher from="dashboard" current="arcade" />
    </div>
  )
}
