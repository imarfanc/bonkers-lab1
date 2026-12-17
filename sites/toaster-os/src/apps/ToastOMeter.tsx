import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Button, Select, Tooltip } from 'antd'
import { useOs } from '../state'
import { BREADS, breadById, grade, ratePerSecond, targetFor, toastColor, type BreadId } from '../toaster'

const SLICE = 'M0,62 L0,18 C0,5 7,0 13,2 C19,-4 33,-4 39,2 C45,0 52,5 52,18 L52,62 Z'

export default function ToastOMeter() {
  const { state, dispatch, open } = useOs()
  const { slice, lever, settings, last, history, popId } = state
  const [flying, setFlying] = useState<number | null>(null)
  const seenPop = useRef(popId)

  // A slice that left at escape velocity gets one last flight across the window.
  useEffect(() => {
    if (popId === seenPop.current) return
    seenPop.current = popId
    if (!slice) setFlying(popId)
  }, [popId, slice])
  useEffect(() => {
    if (flying === null) return
    const t = window.setTimeout(() => setFlying(null), 1300)
    return () => window.clearTimeout(t)
  }, [flying])

  const bread = breadById(slice?.bread ?? settings.bread)
  const doneness = slice?.doneness ?? 0
  const color = toastColor(doneness, bread.base)
  const target = targetFor(settings.level)
  const rate = ratePerSecond(settings.voltage, bread, settings.bagelMode)
  const eta = isFinite(target) ? Math.max(0, (target - doneness) / rate) : Infinity
  const tempF = lever ? Math.round(150 + Math.min(doneness, 140) * 2.4) : 72
  const preview = grade(doneness)
  const dialAngle = -135 + ((settings.level - 1) / 10) * 270
  const smoking = lever && doneness > 92

  const breadOptions = [
    ...BREADS.map((b) => ({ value: b.id, label: `${b.emoji} ${b.name}` })),
    { value: 'fork', label: '🍴 A Fork (absolutely not)', disabled: true },
  ]

  return (
    <div className="toastometer">
      <div className="toaster-stage">
        <svg viewBox="0 0 300 230" className="toaster-svg" role="img" aria-label="The toaster">
          <defs>
            <linearGradient id="chrome" x1="0" x2="1">
              <stop offset="0" stopColor="#9aa1a8" />
              <stop offset="0.18" stopColor="#f4f6f8" />
              <stop offset="0.5" stopColor="#c9ced3" />
              <stop offset="0.82" stopColor="#f0f2f4" />
              <stop offset="1" stopColor="#8a9198" />
            </linearGradient>
            <radialGradient id="glow" cx="0.5" cy="1" r="1">
              <stop offset="0" stopColor="#ffb347" />
              <stop offset="1" stopColor="#ff3d00" stopOpacity="0" />
            </radialGradient>
            <clipPath id="above-slots"><rect x="-300" y="-500" width="900" height="576" /></clipPath>
          </defs>

          {/* bread, drawn behind the body so it can sink into the slot */}
          <g clipPath="url(#above-slots)">
            {slice && (
              <g className={`bread ${lever ? 'down' : 'up'} ${popId > 0 && !lever ? 'jump' : ''}`} key={popId} style={{ '--jump': `${settings.popForce * 9}px` } as CSSProperties}>
                <path d={SLICE} transform="translate(84,26)" fill={color} stroke="rgba(70,40,10,0.55)" strokeWidth={4} />
                {doneness > 118 && <text x="110" y="52" textAnchor="middle" fontSize="16">💀</text>}
              </g>
            )}
            {flying !== null && (
              <g className="bread flying" key={`fly${flying}`}>
                <path d={SLICE} transform="translate(84,26)" fill={toastColor(last?.doneness ?? 60, breadById(last?.bread ?? 'white').base)} stroke="rgba(70,40,10,0.55)" strokeWidth={4} />
              </g>
            )}
          </g>

          {smoking && (
            <g className="svg-smoke">
              <circle cx="105" cy="40" r="10" /><circle cx="118" cy="30" r="13" /><circle cx="100" cy="20" r="9" />
            </g>
          )}

          <rect x="34" y="70" width="232" height="140" rx="40" fill="url(#chrome)" stroke="#6b7177" strokeWidth={2} />
          <rect x="52" y="84" width="40" height="110" rx="18" fill="#fff" opacity="0.35" />
          {/* slots */}
          <rect x="78" y="70" width="62" height="12" rx="5" fill="#2b2b2b" />
          <rect x="160" y="70" width="62" height="12" rx="5" fill="#2b2b2b" />
          {lever && <rect x="78" y="70" width="62" height="12" rx="5" fill="url(#glow)" className="slot-glow" />}
          {lever && <rect x="160" y="70" width="62" height="12" rx="5" fill="url(#glow)" className="slot-glow" opacity="0.5" />}
          <text x="191" y="66" textAnchor="middle" fontSize="9" fill="#7a5a3a" className="slot2-label">slot 2 (sulking)</text>

          {/* lever */}
          <rect x="262" y="92" width="8" height="96" rx="4" fill="#4a4f55" />
          <g className="lever" style={{ transform: `translateY(${lever ? 70 : 0}px)` }}>
            <rect x="256" y="96" width="34" height="14" rx="5" fill="#2f3337" />
          </g>

          {/* dial */}
          <circle cx="150" cy="150" r="26" fill="#f6f1e7" stroke="#6b7177" strokeWidth={2} />
          {Array.from({ length: 11 }, (_, i) => {
            const a = ((-135 + i * 27) * Math.PI) / 180
            return <line key={i} x1={150 + Math.sin(a) * 20} y1={150 - Math.cos(a) * 20} x2={150 + Math.sin(a) * 24} y2={150 - Math.cos(a) * 24} stroke={i === 10 ? '#d32f2f' : '#6b7177'} strokeWidth={i === 10 ? 3 : 1.5} />
          })}
          <g style={{ transform: `rotate(${dialAngle}deg)`, transformOrigin: '150px 150px', transition: 'transform 0.4s cubic-bezier(.5,1.8,.5,1)' }}>
            <line x1="150" y1="150" x2="150" y2="131" stroke="#b5651d" strokeWidth={4} strokeLinecap="round" />
          </g>
          <circle cx="150" cy="150" r="4" fill="#6b7177" />
          <text x="150" y="196" textAnchor="middle" fontSize="10" fill="#4a4f55" fontWeight="bold">TOASTMASTER 2-SLICE</text>
          <circle cx="210" cy="150" r="5" fill={lever ? '#ff3b30' : '#5a1a14'} className={lever ? 'led-on' : ''} />
          <text x="210" y="168" textAnchor="middle" fontSize="7" fill="#4a4f55">HOT</text>
          {/* feet */}
          <rect x="60" y="206" width="30" height="10" rx="4" fill="#3a3f44" />
          <rect x="210" y="206" width="30" height="10" rx="4" fill="#3a3f44" />
        </svg>
        {lever && <div className="heat-waves" aria-hidden><span /><span /><span /></div>}
      </div>

      <div className="tm-readouts">
        <div className="lcd">
          <span>{lever ? 'TOASTING' : slice ? (doneness > 0 ? 'POPPED' : 'READY') : 'EMPTY'}</span>
          <b>{tempF}°F</b>
          <span>{lever ? (isFinite(eta) ? `ETA ${eta.toFixed(1)}s` : 'ETA ∞ (level 11)') : `LVL ${settings.level}`}</span>
        </div>
        <div className="doneness">
          <div className="doneness-bar">
            <div className="doneness-fill" style={{ width: `${Math.min(100, (doneness / 145) * 100)}%` }} />
            {isFinite(target) && <div className="doneness-target" style={{ left: `${(target / 145) * 100}%` }} title="Target" />}
            <div className="golden-zone" />
          </div>
          <div className="doneness-labels"><span>bread</span><span>golden</span><span>charcoal</span><span>carbon</span></div>
          <small>{doneness.toFixed(1)} toastons · looking {preview.label.toLowerCase()} {preview.emoji}</small>
        </div>
      </div>

      <div className="tm-controls">
        <Select<BreadId | 'fork'>
          value={slice?.bread ?? settings.bread}
          disabled={lever}
          onChange={(v) => v !== 'fork' && dispatch({ type: 'insert', bread: v })}
          options={breadOptions}
          style={{ minWidth: 190 }}
          popupMatchSelectWidth={false}
        />
        {!lever ? (
          <Button type="primary" size="large" className="lever-btn" onClick={() => dispatch({ type: 'lever' })} disabled={state.alarm}>
            ⬇ Press lever
          </Button>
        ) : (
          <Button size="large" danger className="lever-btn" onClick={() => dispatch({ type: 'pop' })}>
            ⬆ Pop it now
          </Button>
        )}
        {slice && !lever && doneness > 0 && (
          <Tooltip title="Throws this slice away and loads a fresh one">
            <Button onClick={() => dispatch({ type: 'insert', bread: slice.bread })}>New slice</Button>
          </Tooltip>
        )}
      </div>
      <p className="tm-note">{bread.emoji} <b>{bread.name}:</b> {bread.note}{doneness > 0 && !lever ? ' Press the lever again to toast it some more (re-toasting is legal here).' : ''}</p>

      {last && (
        <div className={`result grade-${last.grade.score}`}>
          <span className="result-emoji">{last.grade.emoji}</span>
          <div>
            <b>Toast #{last.n}: {last.grade.label}</b>
            <p>{last.grade.verdict}</p>
          </div>
          <Button size="small" onClick={() => open('explorer')}>View in Crumb Explorer</Button>
        </div>
      )}

      {history.length > 0 && (
        <div className="rack" aria-label="Toast history">
          <small>Toast rack:</small>
          {history.map((h) => (
            <Tooltip key={h.n} title={`#${h.n} ${breadById(h.bread).name}: ${h.grade.label}`}>
              <span className="rack-slice" style={{ background: toastColor(h.doneness, breadById(h.bread).base) }} />
            </Tooltip>
          ))}
        </div>
      )}
    </div>
  )
}
