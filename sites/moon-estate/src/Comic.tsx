import type { ReactNode } from 'react'
import { fmt, type Listing } from './estate'

interface Props {
  name: string
  listing: Listing
  phase: { icon: string; name: string }
  transport: { id: string; name: string }
  guests: number
  reference: string
}

function Person({ x, y, helmet = false, scale = 1, wave = false }: { x: number; y: number; helmet?: boolean; scale?: number; wave?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className="comic-ink">
      <rect x="-14" y="-8" width="28" height="42" rx="10" fill={helmet ? '#f4f4f5' : '#d4d4d8'} />
      <circle cy="-22" r="14" fill="#fafafa" />
      <circle cx="-5" cy="-24" r="1.8" fill="#18181b" />
      <circle cx="5" cy="-24" r="1.8" fill="#18181b" />
      <path d="M-5,-16 Q0,-12 5,-16" fill="none" strokeWidth="1.6" />
      {helmet && <circle cy="-22" r="19" fill="#e4e4e7" fillOpacity="0.25" strokeWidth="2.4" />}
      <line x1="-14" y1="4" x2="-24" y2={wave ? -20 : 20} strokeWidth="4" strokeLinecap="round" />
      <line x1="14" y1="4" x2="24" y2="20" strokeWidth="4" strokeLinecap="round" />
      <line x1="-6" y1="34" x2="-8" y2="52" strokeWidth="4" strokeLinecap="round" />
      <line x1="6" y1="34" x2="8" y2="52" strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

function Agent({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="comic-ink">
      <line x1="0" y1="-46" x2="0" y2="-60" strokeWidth="2" />
      <circle cy="-62" r="4" fill="#fafafa" className="blink" />
      <rect x="-18" y="-46" width="36" height="28" rx="6" fill="#e4e4e7" />
      <rect x="-11" y="-38" width="8" height="8" fill="#18181b" />
      <rect x="3" y="-38" width="8" height="8" fill="#18181b" />
      <rect x="-16" y="-14" width="32" height="40" rx="4" fill="#a1a1aa" />
      <path d="M-8,-12 L0,-6 L8,-12 L8,-2 L0,-6 L-8,-2 Z" fill="#18181b" />
      <line x1="-6" y1="26" x2="-6" y2="44" strokeWidth="4" />
      <line x1="6" y1="26" x2="6" y2="44" strokeWidth="4" />
    </g>
  )
}

function Panel({ n, caption, bubble, bubbleSide = 'left', children, sfx }: { n: number; caption: string; bubble: string; bubbleSide?: 'left' | 'right'; children: ReactNode; sfx?: string }) {
  return (
    <div className="comic-panel" style={{ animationDelay: `${n * 0.35}s` }}>
      <div className="comic-caption">{caption}</div>
      <svg viewBox="0 0 220 160" width="100%" className="comic-scene">{children}</svg>
      <div className={`comic-bubble comic-bubble-${bubbleSide}`}>{bubble}</div>
      {sfx && <div className="comic-sfx">{sfx}</div>}
    </div>
  )
}

/** The booking confirmation, told as a four-panel comic strip starring the buyer. */
export default function Comic({ name, listing, phase, transport, guests, reference }: Props) {
  const who = name.trim() || 'Our Hero'
  const sfx = transport.id === 'catapult' ? 'BOING!' : transport.id === 'rocket' ? 'WHOOSH!' : 'ding… ding… ding…'
  const party = guests > 1 ? ` (and ${guests - 1} brave guest${guests > 2 ? 's' : ''})` : ''
  return (
    <div className="comic">
      <div className="comic-title">THE AMAZING ADVENTURES OF {who.toUpperCase()}</div>
      <div className="comic-grid">
        <Panel n={0} caption="Meanwhile, on Earth…" bubble={`I'd like to view ${listing.name}, please.`}>
          <rect x="0" y="118" width="220" height="42" fill="#d4d4d8" />
          <rect x="120" y="86" width="80" height="10" fill="#a1a1aa" className="comic-ink" />
          <rect x="140" y="56" width="40" height="30" fill="#fafafa" className="comic-ink" />
          <circle cx="190" cy="30" r="16" fill="#e4e4e7" className="comic-ink" />
          <Person x={80} y={70} />
        </Panel>
        <Panel n={1} caption={`${transport.name}, ${phase.icon} ${phase.name}`} bubble={transport.id === 'elevator' ? 'Are we nearly there yet?' : 'AAAAAAAAAA!'} bubbleSide="right" sfx={sfx}>
          <circle cx="40" cy="40" r="28" fill="#d4d4d8" className="comic-ink" />
          {[20, 60, 100, 140, 180].map((x) => <circle key={x} cx={x} cy={120 - (x % 3) * 20} r="1.6" fill="#18181b" />)}
          {transport.id === 'elevator' ? (
            <g className="comic-ink">
              <line x1="150" y1="0" x2="150" y2="160" strokeWidth="2" />
              <rect x="128" y="70" width="44" height="40" fill="#e4e4e7" />
              <Person x={150} y={86} scale={0.55} helmet />
            </g>
          ) : (
            <g transform="rotate(-30 130 90)" className="comic-ink">
              <path d="M100,80 L160,80 L180,90 L160,100 L100,100 Z" fill="#e4e4e7" />
              <path d="M100,80 L88,70 L100,90 L88,110 L100,100" fill="#a1a1aa" />
              <circle cx="150" cy="90" r="6" fill="#fafafa" />
              <path d="M88,90 L56,84 L64,90 L56,96 Z" fill="#fafafa" className="flame" />
            </g>
          )}
        </Panel>
        <Panel n={2} caption={`Later, at ${listing.area}…`} bubble={`Welcome${party}! Mind the ${listing.style === 'pit' ? 'drop' : 'bootprints'}.`} bubbleSide="right">
          <path d="M0,130 Q110,118 220,130 L220,160 L0,160 Z" fill="#d4d4d8" className="comic-ink" />
          <circle cx="190" cy="26" r="14" fill="#a1a1aa" className="comic-ink" />
          <Person x={64} y={70} helmet wave />
          <Agent x={156} y={88} />
        </Panel>
        <Panel n={3} caption="Moments later" bubble={`I'll take it! Is ${fmt(listing.price)} wheels of cheese… negotiable?`}>
          <path d="M0,132 Q110,124 220,132 L220,160 L0,160 Z" fill="#d4d4d8" className="comic-ink" />
          <path d="M120,130 A44,40 0 0 1 208,130 Z" fill="#f4f4f5" className="comic-ink" />
          <Person x={64} y={74} helmet />
          <text x="150" y="60" className="comic-heart">♥</text>
        </Panel>
      </div>
      <div className="comic-footer">
        <span>THE END?</span>
        <span>Booking ref <b>{reference}</b> · {phase.icon} {phase.name} viewing · bring cheese</span>
      </div>
    </div>
  )
}
