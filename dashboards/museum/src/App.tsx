import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { SITES, dashboardHref, siteHref, type SiteEntry } from '../../../shared/sites'
import DashboardSwitcher from '../../../shared/DashboardSwitcher'

const GLOSSARY_HREF = `${dashboardHref('dashboard', 'classic')}#glossary`
const YEAR = new Date().getFullYear()
const FRAMES = ['gilt', 'ebony', 'walnut', 'gallery'] as const
const MOVEMENTS = ['Concentric Period', 'Late Stripe', 'Dot Matrix School', 'Neo-Blockist'] as const

// ---------- helpers ----------

function hash(s: string): number {
  let h = 2166136261
  for (const ch of s) {
    h ^= ch.codePointAt(0) ?? 0
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function luminance(hex: string): number {
  const v = hex.replace('#', '')
  const full = v.length === 3 ? v.split('').map((c) => c + c).join('') : v
  const n = parseInt(full, 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const x = c / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const inkOn = (bg: string) => (luminance(bg) > 0.45 ? '#1b1a17' : '#f6f0e2')
const frameOf = (s: SiteEntry) => FRAMES[(hash(s.slug) >>> 7) % FRAMES.length]
const styleOf = (s: SiteEntry) => hash(s.slug) % 4
const pad2 = (n: number) => String(n).padStart(2, '0')

// ---------- the poster, drawn from a site's emoji and colors ----------

function Poster({ s }: { s: SiteEntry }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const h = hash(s.slug)
  const [c0, c1] = s.colors
  const cream = '#f3ead6'
  const ink = '#1b1a17'
  const style = styleOf(s)
  const bg = style === 2 ? c1 : c0
  const text = inkOn(bg)
  const tilt = ((h >>> 11) % 50) - 25

  let art: ReactNode
  if (style === 0) {
    // Concentric sun over a horizon
    art = (
      <>
        <rect width="300" height="400" fill={c0} />
        <rect y="250" width="300" height="150" fill={c1} opacity="0.35" />
        {[150, 122, 96, 72].map((r, i) => (
          <circle key={r} cx="150" cy="180" r={r} fill={i % 2 ? c0 : c1} opacity={i === 0 ? 0.9 : 1} />
        ))}
        <rect y="248" width="300" height="4" fill={cream} opacity="0.7" />
      </>
    )
  } else if (style === 1) {
    // Tilted stripes with a cream disc
    art = (
      <>
        <rect width="300" height="400" fill={c0} />
        <g transform={`rotate(${tilt} 150 200)`}>
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={-200 + i * 52} y="-200" width="26" height="800" fill={c1} />
          ))}
        </g>
        <circle cx="150" cy="185" r="88" fill={cream} />
        <circle cx="150" cy="185" r="88" fill="none" stroke={ink} strokeWidth="3" />
      </>
    )
  } else if (style === 2) {
    // A field of dots that grow towards one corner
    const dots = []
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 7; x++) {
        const r = 4 + ((x + y + (h % 5)) % 7) * 2.2
        dots.push(<circle key={`${x}-${y}`} cx={22 + x * 43} cy={22 + y * 43} r={r} fill={c0} opacity={0.85} />)
      }
    art = (
      <>
        <rect width="300" height="400" fill={c1} />
        {dots}
        <rect x="60" y="100" width="180" height="170" fill={c1} />
      </>
    )
  } else {
    // Blocks and quarter circles
    art = (
      <>
        <rect width="300" height="400" fill={c0} />
        <rect x="0" y="0" width="150" height="150" fill={c1} />
        <path d="M300 150 A150 150 0 0 0 150 300 L300 300 Z" fill={cream} opacity="0.9" />
        <path d="M0 300 A150 150 0 0 1 150 150 L150 300 Z" fill={c1} opacity="0.55" />
        <rect x="150" y="0" width="150" height="40" fill={ink} opacity="0.85" />
        <circle cx={70 + (h % 160)} cy="330" r="22" fill={cream} />
      </>
    )
  }

  return (
    <svg className="poster" viewBox="0 0 300 400" role="img" aria-label={`Poster for ${s.name}`}>
      <defs>
        <filter id={`grain-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      {art}
      <text x="150" y="222" textAnchor="middle" fontSize="112" className="poster-emoji">{s.emoji}</text>
      <rect width="300" height="400" filter={`url(#grain-${uid})`} />
      <text x="20" y="360" fill={text} className="poster-title">{s.name.toUpperCase()}</text>
      <text x="20" y="381" fill={text} className="poster-sub">BONKERS LAB · No. {pad2(s.number)}</text>
      <text x="280" y="381" fill={text} textAnchor="end" className="poster-sub">{YEAR}</text>
    </svg>
  )
}

function Placard({ s }: { s: SiteEntry }) {
  return (
    <div className="placard">
      <div className="pl-no">No. {pad2(s.number)}</div>
      <div className="pl-name">{s.name}</div>
      <div className="pl-tag">{s.tagline}</div>
      <div className="pl-medium">Medium: {s.tags.join(', ')}</div>
    </div>
  )
}

// ---------- page ----------

export default function App() {
  const [open, setOpen] = useState<number | null>(null)
  const [origin, setOrigin] = useState('50% 50%')
  const rootRef = useRef<HTMLDivElement>(null)
  const frameRefs = useRef<(HTMLButtonElement | null)[]>([])
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastOpened = useRef<number | null>(null)

  // The spotlight follows the pointer, at most once a frame.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    let raf = 0
    let x = window.innerWidth / 2
    let y = window.innerHeight / 3
    const paint = () => {
      raf = 0
      el.style.setProperty('--mx', `${x}px`)
      el.style.setProperty('--my', `${y}px`)
    }
    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const isOpen = open !== null

  // While a detail view is open: lock scrolling, move focus in, handle keys, and give focus back after.
  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      const n = SITES.length
      if (e.key === 'Escape') setOpen(null)
      else if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o + 1) % n))
      else if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o - 1 + n) % n))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
      const back = lastOpened.current
      if (back !== null) frameRefs.current[back]?.focus({ preventScroll: true })
    }
  }, [isOpen])

  useEffect(() => {
    if (open !== null) lastOpened.current = open
  }, [open])

  const openAt = (i: number, e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    // Keyboard clicks have no pointer position, so zoom from the frame's middle.
    const x = e.clientX || r.left + r.width / 2
    const y = e.clientY || r.top + r.height / 2
    setOrigin(`${x}px ${y}px`)
    setOpen(i)
  }

  const site = open !== null ? SITES[open] : undefined
  const n = SITES.length

  return (
    <div className="museum" ref={rootRef}>
      <div className="spotlight" aria-hidden="true" />

      <header className="lobby">
        <p className="pre">Permanent collection · Gallery 1 · Admission free</p>
        <h1>The Museum of Small, Ridiculous Websites</h1>
        <p className="sub">
          {n} works from the Bonkers Lab, hung in order of acquisition. Please do not touch the art. You may, however, click it.
        </p>
        <a className="guide" href={GLOSSARY_HREF}>Visitor guide (Glossary) →</a>
      </header>

      <main className="wall">
        {SITES.map((s, i) => (
          <figure
            key={s.slug}
            className={`exhibit${s.number % 5 === 1 ? ' feature' : ''}`}
            style={{ '--c0': s.colors[0], '--c1': s.colors[1], '--hang': `${(hash(s.slug) % 5) * 6}px` } as CSSProperties}
          >
            <button
              type="button"
              ref={(el) => {
                frameRefs.current[i] = el
              }}
              className={`frame ${frameOf(s)}`}
              onClick={(e) => openAt(i, e)}
              aria-label={`Look closer at No. ${s.number}, ${s.name}`}
            >
              <span className="mat">
                <Poster s={s} />
              </span>
            </button>
            <figcaption>
              <Placard s={s} />
            </figcaption>
          </figure>
        ))}
      </main>

      <footer className="floor">
        <p>The Bonkers Lab Museum · Open every day, including the ones that don't exist · Exit through the gift shop (there is no gift shop)</p>
      </footer>

      {site && open !== null && (
        <div className="detail" role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={() => setOpen(null)}>
          <div className="detail-stage" style={{ transformOrigin: origin }}>
            <div className="detail-inner" onClick={(e) => e.stopPropagation()}>
              <div className={`frame big ${frameOf(site)}`} key={site.slug}>
                <span className="mat">
                  <Poster s={site} />
                </span>
              </div>
              <div className="detail-text">
                <div className="pl-no">
                  No. {pad2(site.number)} of {n} · {MOVEMENTS[styleOf(site)]}
                </div>
                <h2 id="detail-title">{site.name}</h2>
                <p className="detail-tag">{site.tagline}</p>
                <h3>Curator's note</h3>
                <p>{site.pitch}</p>
                <dl>
                  <dt>Medium</dt>
                  <dd>{site.tags.join(', ')}</dd>
                  <dt>Dimensions</dt>
                  <dd>One browser tab, variable</dd>
                  <dt>Credit</dt>
                  <dd>Gift of the Bonkers Lab, {YEAR}. Accession no. BL.{YEAR}.{pad2(site.number)}</dd>
                  <dt>Palette</dt>
                  <dd className="swatches">
                    <i style={{ background: site.colors[0] }} />
                    <i style={{ background: site.colors[1] }} />
                    <span>{site.colors.join(' · ')}</span>
                  </dd>
                </dl>
                <a className="enter" href={siteHref('dashboard', site.slug)}>
                  Enter exhibit {site.emoji} →
                </a>
                <div className="detail-nav">
                  <button type="button" onClick={() => setOpen((open - 1 + n) % n)} aria-label="Previous work">← Previous</button>
                  <button type="button" ref={closeRef} onClick={() => setOpen(null)}>Close</button>
                  <button type="button" onClick={() => setOpen((open + 1) % n)} aria-label="Next work">Next →</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <DashboardSwitcher from="dashboard" current="museum" />
    </div>
  )
}
