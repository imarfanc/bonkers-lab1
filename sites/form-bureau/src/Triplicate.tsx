import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent, type ReactNode } from 'react'
import { App as AntApp, Button } from 'antd'
import { CheckOutlined, ReloadOutlined, SendOutlined } from '@ant-design/icons'
import { StampMark, StampTool } from './Stamp'
import { COPIES, PURPOSES, STAMPS, checkCopy, fmtNumber, type Application, type CopyKey, type PlacedStamp, type StampKind } from './bureau'
import { sfx } from './sfx'

/** The typed-up contents of Form 27-B, as they appear on every copy. */
export function FormSheet({ app, queueNumber, copy, children }: { app: Application; queueNumber: number; copy: CopyKey; children?: ReactNode }) {
  const idx = COPIES.findIndex((c) => c.key === copy)
  const purpose = PURPOSES.find((p) => p.value === app.purpose)?.label ?? app.purpose
  return (
    <div className={`fb-sheet is-${copy}`}>
      <div className="fb-sheet-head">
        <span>FORM 27-B</span>
        <span>COPY {idx + 1} OF 3</span>
      </div>
      <div className={`fb-sheet-body${idx > 0 ? ' is-carbon' : ''}`}>
        <div><b>NAME</b> {app.name}</div>
        <div><b>FORMERLY</b> {app.previousName}</div>
        <div><b>BORN</b> {app.dob} · <b>HEIGHT</b> {app.heightStaples} STAPLES</div>
        <div><b>FAV. NO.</b> {app.favouriteNumber} · <b>QUEUE</b> {fmtNumber(queueNumber)}</div>
        <div><b>PURPOSE</b> {purpose}</div>
        <div className="fb-sheet-expl">“{app.explanation}”</div>
      </div>
      <div className="fb-sheet-stampzone">FOR OFFICIAL STAMPING</div>
      {children}
    </div>
  )
}

interface Drag {
  kind: StampKind
  x: number
  y: number
  moved: boolean
}

const MAX_INK = 5

export default function Triplicate({ app, queueNumber, onDone }: { app: Application; queueNumber: number; onDone: (stampsUsed: number) => void }) {
  const { message } = AntApp.useApp()
  const [stamps, setStamps] = useState<Record<CopyKey, PlacedStamp[]>>({ white: [], yellow: [], pink: [] })
  const [armed, setArmed] = useState<StampKind | null>(null)
  const [ghost, setGhost] = useState<{ kind: StampKind; x: number; y: number } | null>(null)
  const [ink, setInk] = useState(MAX_INK)
  const [used, setUsed] = useState(0)
  const drag = useRef<Drag | null>(null)
  const serial = useRef(0)

  const checks = COPIES.map((c) => ({ ...c, check: checkCopy(c.needs, stamps[c.key]) }))
  const allOk = checks.every((c) => c.check.ok)

  const place = (copy: CopyKey, el: HTMLElement, clientX: number, clientY: number, kind: StampKind) => {
    const r = el.getBoundingClientRect()
    const x = Math.max(16, Math.min(84, ((clientX - r.left) / r.width) * 100))
    const y = Math.max(12, Math.min(90, ((clientY - r.top) / r.height) * 100))
    serial.current += 1
    const s: PlacedStamp = { id: serial.current, kind, x, y, rot: Math.round(Math.random() * 30 - 15), ink: ink / MAX_INK }
    setStamps((all) => ({ ...all, [copy]: [...all[copy], s] }))
    setUsed((u) => u + 1)
    setInk((i) => Math.max(0, i - 1))
    sfx.thunk()
    el.animate(
      [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(3px) scale(0.985)' }, { transform: 'translateY(0) scale(1)' }],
      { duration: 220, easing: 'ease-out' },
    )
    if (kind === 'DENIED') message.warning('You have denied your own application. It can be OVERRULED, which is a separate stamp.')
    if (ink <= 1) message.info('The stamp is running dry. Your impressions are now "faint but legally binding". The ink pad is to the right of the stamps.')
  }

  const down = (kind: StampKind) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { kind, x: e.clientX, y: e.clientY, moved: false }
  }

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d) return
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) d.moved = true
    if (d.moved) setGhost({ kind: d.kind, x: e.clientX, y: e.clientY })
  }

  const up = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    drag.current = null
    setGhost(null)
    if (!d) return
    if (!d.moved) {
      setArmed((a) => (a === d.kind ? null : d.kind))
      return
    }
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-copy]')
    if (target) place(target.dataset.copy as CopyKey, target, e.clientX, e.clientY, d.kind)
  }

  const clickDoc = (copy: CopyKey) => (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!armed) {
      message.info('Pick up a stamp first. Click a stamp, or drag it onto a copy.')
      return
    }
    place(copy, e.currentTarget, e.clientX, e.clientY, armed)
  }

  const keyDoc = (copy: CopyKey) => (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if ((e.key === 'Enter' || e.key === ' ') && armed) {
      e.preventDefault()
      const r = e.currentTarget.getBoundingClientRect()
      place(copy, e.currentTarget, r.left + r.width * (0.3 + Math.random() * 0.4), r.top + r.height * (0.55 + Math.random() * 0.3), armed)
    }
  }

  const fresh = (copy: CopyKey) => {
    sfx.tear()
    setStamps((all) => ({ ...all, [copy]: [] }))
    message.info('A fresh copy has been issued. The old one has been filed under "Oops".')
  }

  const reink = () => {
    setInk(MAX_INK)
    sfx.clack()
    message.success('Stamp re-inked. Your fingers are now also official.')
  }

  return (
    <div className={`fb-triplicate${armed ? ' is-armed' : ''}`}>
      <div className="fb-tray-card">
        <div className="fb-tray-head">
          <div>
            <div className="fb-h3">THE STAMPING TABLE</div>
            <div className="fb-small">Click a stamp to pick it up, then click a copy. Or drag it on. Stamps used: {used}</div>
          </div>
          <button type="button" className="fb-inkpad" onClick={reink} aria-label="Re-ink the stamps">
            <span className="fb-inkpad-pad" style={{ opacity: 0.35 + (ink / MAX_INK) * 0.65 }} />
            <span className="fb-small">Ink pad {Math.round((ink / MAX_INK) * 100)}%</span>
          </button>
        </div>
        <div className="fb-tray">
          {STAMPS.map((s) => (
            <div key={s.kind} className="fb-tray-slot">
              <StampTool
                kind={s.kind}
                armed={armed === s.kind}
                ink={ink / MAX_INK}
                onPointerDown={down(s.kind)}
                onPointerMove={move}
                onPointerUp={up}
                onActivate={() => setArmed((a) => (a === s.kind ? null : s.kind))}
              />
              <span className="fb-tray-note">{s.note}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="fb-copies">
        {checks.map((c, i) => (
          <div key={c.key} className="fb-copy-col" style={{ ['--tilt' as string]: `${(i - 1) * 1.2}deg` }}>
            <div className="fb-copy-label">
              <b>{c.label.toUpperCase()}</b> · {c.who}
            </div>
            <div
              className="fb-copy-target"
              data-copy={c.key}
              onClick={clickDoc(c.key)}
              onKeyDown={keyDoc(c.key)}
              tabIndex={0}
              role="button"
              aria-label={`${c.label}. ${armed ? `Press Enter to stamp ${armed}.` : 'Pick up a stamp first.'}`}
            >
              <FormSheet app={app} queueNumber={queueNumber} copy={c.key}>
                {stamps[c.key].map((s) => (
                  <StampMark key={s.id} s={s} />
                ))}
              </FormSheet>
            </div>
            <ul className="fb-needs">
              {c.needs.map((k) => {
                const ok = stamps[c.key].some((s) => s.kind === k)
                return (
                  <li key={k} className={ok ? 'is-ok' : ''}>
                    {ok ? <CheckOutlined /> : '○'} {k}
                  </li>
                )
              })}
              {c.check.unruled > 0 && <li className="is-bad">✕ {c.check.unruled} DENIED not yet OVERRULED</li>}
            </ul>
            <Button size="small" type="text" icon={<ReloadOutlined />} onClick={() => fresh(c.key)}>
              Request a fresh copy
            </Button>
          </div>
        ))}
      </div>

      <div className="fb-submit-bar">
        <span className="fb-small">
          {allOk ? 'All three copies are correctly stamped. This has never happened before.' : 'Each copy needs its own stamps. Extra stamps are permitted, and quietly admired.'}
        </span>
        <Button type="primary" size="large" icon={<SendOutlined />} disabled={!allOk} onClick={() => onDone(used)}>
          Submit to Window 4
        </Button>
      </div>

      {ghost && (
        <div className="fb-ghost" style={{ left: ghost.x, top: ghost.y }}>
          <StampTool kind={ghost.kind} ghost />
        </div>
      )}
    </div>
  )
}
