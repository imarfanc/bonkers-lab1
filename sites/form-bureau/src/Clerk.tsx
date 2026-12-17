import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { Button, Progress } from 'antd'
import { TrophyOutlined } from '@ant-design/icons'
import { FormSheet } from './Triplicate'
import { StampMark, StampTool } from './Stamp'
import { OBJECTIONS, initialsOf, pickObjections, type Application, type ObjectionKind, type PlacedStamp } from './bureau'
import { sfx } from './sfx'

const CLERKS = [
  { name: 'Clerk G. Pemberton-Inkwell', title: 'Senior Rejector', face: '🧑‍💼' },
  { name: 'Supervisor D. Margin', title: 'Deputy Head of Second Opinions', face: '👩‍💼' },
  { name: 'Assistant Clerk Vell', title: 'Rejector (in training)', face: '🧑‍🦱' },
]

const READING = ['Hmm.', 'Hmmm.', 'Let me just…', 'Ah. Ah, I see.', 'One moment. This is a long moment.', 'Interesting. Not in a good way.']

function useTyped(text: string, speed = 22): string {
  const [n, setN] = useState(0)
  useEffect(() => {
    setN(0)
    const id = window.setInterval(() => {
      setN((k) => {
        if (k >= text.length) {
          window.clearInterval(id)
          return k
        }
        return k + 1
      })
    }, speed)
    return () => window.clearInterval(id)
  }, [text, speed])
  return text.slice(0, n)
}

interface TaskProps {
  app: Application
  queueNumber: number
  say: (text: string) => void
  onFixed: () => void
}

function StapleTask({ app, queueNumber, say, onFixed }: TaskProps) {
  const [stapled, setStapled] = useState<string | null>(null)
  const wrong: Record<string, string> = {
    tl: 'That is YOUR upper-left. I said OUR upper-left. We are facing each other.',
    bl: 'That is a lower corner. Lower corners are for Form 27-L.',
    br: 'The lower right? Nobody staples there. Not since the incident.',
  }
  const hit = (c: string) => {
    if (stapled) return
    if (c === 'tr') {
      setStapled(c)
      sfx.thunk()
      say('Upper-left. Our upper-left. Lovely staple. Very centred.')
      window.setTimeout(onFixed, 1100)
    } else {
      sfx.buzz()
      say(wrong[c])
    }
  }
  return (
    <div className="fb-task">
      <div className="fb-task-title">Staple the form in the correct corner</div>
      <div className="fb-staple-stage">
        <FormSheet app={app} queueNumber={queueNumber} copy="white" />
        {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
          <button key={c} type="button" className={`fb-corner is-${c}${stapled === c ? ' is-stapled' : ''}`} onClick={() => hit(c)} aria-label={`Staple ${c}`}>
            {stapled === c ? <span className="fb-staple" /> : '+'}
          </button>
        ))}
      </div>
    </div>
  )
}

function WarmTask({ say, onFixed, app, queueNumber }: TaskProps) {
  const [temp, setTemp] = useState(41)
  const doc = useRef<HTMLDivElement>(null)
  const done = temp <= 22
  const fan = () => {
    if (done) return
    const t = Math.max(21, temp - (4 + Math.random() * 2))
    setTemp(t)
    sfx.clack()
    doc.current?.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(28deg) translateY(-4px)' }, { transform: 'rotateX(0)' }], { duration: 300 })
    if (t <= 22) {
      say('21 degrees. Room temperature. The room thanks you.')
      window.setTimeout(onFixed, 1100)
    } else if (t < 30) say('Cooler. Still a little smug from the photocopier.')
  }
  return (
    <div className="fb-task">
      <div className="fb-task-title">Cool the form to room temperature (22°C or below)</div>
      <div className="fb-warm">
        <div className="fb-thermo" aria-label={`Form temperature ${Math.round(temp)} degrees`}>
          <div className="fb-thermo-fill" style={{ height: `${((temp - 15) / 30) * 100}%` }} />
          <span>{Math.round(temp)}°C</span>
        </div>
        <div ref={doc} className="fb-warm-doc" style={{ ['--heat' as string]: String((temp - 21) / 20) }}>
          <FormSheet app={app} queueNumber={queueNumber} copy="white" />
        </div>
      </div>
      <Button size="large" onClick={fan} disabled={done}>🪭 Fan the form</Button>
    </div>
  )
}

function StampedTask({ app, queueNumber, say, onFixed }: TaskProps) {
  const [mark, setMark] = useState<PlacedStamp | null>(null)
  const stampAt = (x: number, y: number) => {
    if (mark) return
    setMark({ id: 1, kind: 'STAMPED', x: Math.max(18, Math.min(82, x)), y: Math.max(14, Math.min(88, y)), rot: -8 })
    sfx.thunk()
    say('There. Now it says it has been stamped. Which it has. Which it now says.')
    window.setTimeout(onFixed, 1200)
  }
  return (
    <div className="fb-task">
      <div className="fb-task-title">Stamp the form to say it has been stamped</div>
      <div className="fb-stamped-row">
        <StampTool kind="STAMPED" armed />
        <div className="fb-copy-target fb-stamped-doc" role="button"
          tabIndex={0}
          aria-label="White copy. Click to stamp STAMPED."
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            stampAt(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
          }}
          onKeyDown={(e) => e.key === 'Enter' && stampAt(50, 70)}
        >
          <FormSheet app={app} queueNumber={queueNumber} copy="white">{mark && <StampMark s={mark} />}</FormSheet>
        </div>
      </div>
    </div>
  )
}

function RotateTask({ app, queueNumber, say, onFixed }: TaskProps) {
  const [turns, setTurns] = useState(0)
  const turn = () => {
    const t = turns + 1
    setTurns(t)
    sfx.clack()
    if (t === 1) say('Now it is upside down. Please turn it around.')
    else if (t === 2) {
      say('Perfect. Exactly as it was, but correct.')
      window.setTimeout(onFixed, 1300)
    }
  }
  return (
    <div className="fb-task">
      <div className="fb-task-title">Face the form the right way</div>
      <div className="fb-rotate-stage">
        <div className="fb-rotate-doc" style={{ transform: `rotate(${turns * 180}deg)` }}>
          <FormSheet app={app} queueNumber={queueNumber} copy="white" />
        </div>
      </div>
      <Button size="large" onClick={turn} disabled={turns >= 2}>↻ Turn the form around</Button>
    </div>
  )
}

function BellTask({ say, onFixed }: TaskProps) {
  const [rings, setRings] = useState(0)
  const ring = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (rings >= 3) return
    const r = rings + 1
    setRings(r)
    sfx.ding()
    e.currentTarget.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }], { duration: 320 })
    if (r === 3) {
      say('I was here the whole time. Please don\u2019t ring the bell.')
      window.setTimeout(onFixed, 1500)
    }
  }
  return (
    <div className="fb-task">
      <div className="fb-task-title">Ring the bell three times to indicate urgency</div>
      <button type="button" className="fb-bell" onClick={ring} aria-label="Ring the bell">🛎️</button>
      <div className="fb-small">Rings: {rings} of 3. Ringing more than three times is a separate complaint.</div>
    </div>
  )
}

function InitialsTask({ app, say, onFixed }: TaskProps) {
  const [done, setDone] = useState<boolean[]>([false, false, false])
  const pen = useRef<HTMLSpanElement>(null)
  const ini = initialsOf(app.name)
  const sign = (i: number) => {
    if (done[i]) return
    const next = done.map((d, k) => d || k === i)
    setDone(next)
    sfx.clack()
    pen.current?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px) rotate(-12deg)' }, { transform: 'translateX(6px) rotate(8deg)' }, { transform: 'translateX(0)' }], { duration: 360 })
    if (next.every(Boolean)) {
      say(`${ini}, ${ini} and ${ini}. A consistent hand. The pen approves, and so, provisionally, do I.`)
      window.setTimeout(onFixed, 1300)
    } else if (i === 0) say('Using the chained pen, I see. Correct. The chain is for its own protection.')
  }
  return (
    <div className="fb-task">
      <div className="fb-task-title">Initial each section with the chained pen</div>
      <div className="fb-pen-row">
        <span className="fb-chain" aria-hidden />
        <span ref={pen} className="fb-pen" aria-hidden>🖊️</span>
      </div>
      <div className="fb-initials">
        {['A', 'B', 'C'].map((s, i) => (
          <button key={s} type="button" className={`fb-initial-box${done[i] ? ' is-done' : ''}`} onClick={() => sign(i)}>
            <span className="fb-small">SECTION {s}</span>
            <span className="fb-initial-ink">{done[i] ? ini : ''}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const TASKS: Record<ObjectionKind, (p: TaskProps) => ReactNode> = {
  staple: StapleTask,
  warm: WarmTask,
  stamped: StampedTask,
  rotate: RotateTask,
  bell: BellTask,
  initials: InitialsTask,
}

type Stage = 'reading' | 'objection' | 'fixed' | 'approved'

export default function Clerk({ app, queueNumber, onApproved }: { app: Application; queueNumber: number; onApproved: (rejections: number) => void }) {
  const [objections] = useState(() => pickObjections(2))
  const [idx, setIdx] = useState(0)
  const [stage, setStage] = useState<Stage>('reading')
  const [speech, setSpeech] = useState(() => READING[Math.floor(Math.random() * READING.length)])
  const typed = useTyped(speech)
  const clerk = CLERKS[Math.min(idx, CLERKS.length - 1)]
  const objection = OBJECTIONS.find((o) => o.kind === objections[idx])
  const away = stage === 'objection' && objection?.kind === 'bell'

  useEffect(() => {
    if (stage === 'reading') {
      const id = window.setTimeout(() => {
        if (idx < objections.length) {
          const o = OBJECTIONS.find((x) => x.kind === objections[idx])
          sfx.buzz()
          setSpeech(o?.line ?? 'Rejected.')
          setStage('objection')
        } else {
          sfx.thunk()
          setSpeech('Approved. Congratulations. You may now collect your certificate from Window 4, which is this window.')
          setStage('approved')
        }
      }, 2400)
      return () => window.clearTimeout(id)
    }
    if (stage === 'fixed') {
      const id = window.setTimeout(() => {
        const next = idx + 1
        setIdx(next)
        setSpeech(next < objections.length ? `${CLERKS[Math.min(next, CLERKS.length - 1)].name} will now take a second look. ${READING[Math.floor(Math.random() * READING.length)]}` : 'Let me look again. Properly this time. Hmm. Hmmmmm.')
        setStage('reading')
      }, 1200)
      return () => window.clearTimeout(id)
    }
  }, [stage, idx, objections])

  const Task = objection ? TASKS[objection.kind] : null

  return (
    <div className="fb-review">
      <div className="fb-window">
        <div className="fb-window-sign">WINDOW 4 <small>OF 3</small></div>
        <div className="fb-window-glass">
          {away ? (
            <div className="fb-away-sign">BACK IN 5 MINUTES<small>(minutes are approximate)</small></div>
          ) : (
            <div className={`fb-clerk${stage === 'reading' ? ' is-reading' : ''}`} key={idx}>
              <span className="fb-clerk-face" aria-hidden>{clerk.face}</span>
            </div>
          )}
          <div className="fb-voice-hole" aria-hidden />
          {stage === 'approved' && (
            <div className="fb-window-stamp">
              <StampMark s={{ id: 99, kind: 'APPROVED', x: 50, y: 50, rot: -12 }} />
            </div>
          )}
        </div>
        <div className="fb-nameplate">
          <b>{clerk.name}</b>
          <span>{clerk.title}</span>
        </div>
        <div className="fb-counter" />
      </div>

      <div className="fb-review-side">
        <div className="fb-bubble" aria-live="polite">
          {typed}
          <span className="fb-caret" />
        </div>

        {stage === 'objection' && objection && Task && (
          <div className="fb-rejection-slip">
            <div className="fb-slip-head">
              <span>REJECTION SLIP · CODE {objection.code}</span>
              <span>{idx + 1} of {objections.length}, probably</span>
            </div>
            <Task key={objection.kind} app={app} queueNumber={queueNumber} say={setSpeech} onFixed={() => setStage('fixed')} />
          </div>
        )}

        {stage === 'reading' && (
          <div className="fb-reading">
            <Progress percent={100} status="active" showInfo={false} strokeColor="#4b5563" />
            <div className="fb-small">The clerk is reading your form. Slowly. Possibly upside down.</div>
          </div>
        )}

        {stage === 'fixed' && <div className="fb-reading fb-small">Resubmitting your form to the same window…</div>}

        {stage === 'approved' && (
          <div className="fb-approved">
            <p>Form 27-B has been approved after {objections.length} rejections. This is a Bureau record, tied with everyone else.</p>
            <Button type="primary" size="large" icon={<TrophyOutlined />} onClick={() => onApproved(objections.length)}>
              Collect your certificate
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
