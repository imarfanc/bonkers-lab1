import { useEffect, useRef, useState } from 'react'
import { App as AntApp, Tooltip } from 'antd'
import { HomeOutlined, SoundOutlined, StopOutlined } from '@ant-design/icons'
import Lobby from './Lobby'
import FormSteps from './FormSteps'
import Triplicate from './Triplicate'
import Clerk from './Clerk'
import Certificate, { type CertStats } from './Certificate'
import { certificateNumber, type Application, type Phase } from './bureau'
import { setMuted } from './sfx'

const PHASES: { key: Phase; label: string }[] = [
  { key: 'lobby', label: 'Take a number' },
  { key: 'form', label: 'Form 27-B' },
  { key: 'stamps', label: 'Triplicate' },
  { key: 'review', label: 'Window 4' },
  { key: 'certificate', label: 'Certificate' },
]

const POSTERS = [
  { big: 'PLEASE WAIT', small: 'to be asked to wait', tone: 'red' },
  { big: 'NO SMILING', small: 'beyond this point (or before it)', tone: 'green' },
  { big: 'HAVE YOU FILLED IN FORM 1-A?', small: 'Request for Form 1-A', tone: 'beige' },
  { big: 'THIS IS NOT A QUEUE', small: 'The queue is behind you. You are in it.', tone: 'blue' },
  { big: 'PENS ARE CHAINED', small: 'for their own protection', tone: 'beige' },
  { big: 'STAFF OF THE MONTH', small: 'The filing cabinet (again)', tone: 'red' },
]

function WallClock() {
  return (
    <Tooltip title="The clock says 4:55. It has said 4:55 since 1974. The office closes at 5:00.">
      <div className="fb-wallclock" aria-label="A wall clock stuck at 4:55">
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 30}deg)` }} />)}
        <span className="fb-hand is-hour" style={{ transform: 'rotate(147deg)' }} />
        <span className="fb-hand is-min" style={{ transform: 'rotate(330deg)' }} />
        <span className="fb-hand is-sec" />
        <b />
      </div>
    </Tooltip>
  )
}

function Crest() {
  return (
    <svg viewBox="0 0 64 64" className="fb-crest" aria-hidden>
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <rect x="20" y="17" width="24" height="30" rx="1" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="20" y1="27" x2="44" y2="27" stroke="currentColor" strokeWidth="2" />
      <line x1="20" y1="37" x2="44" y2="37" stroke="currentColor" strokeWidth="2" />
      <rect x="29" y="21" width="6" height="2" fill="currentColor" />
      <rect x="29" y="31" width="6" height="2" fill="currentColor" />
      <rect x="29" y="41" width="6" height="2" fill="currentColor" />
    </svg>
  )
}

function Bureau() {
  const { message } = AntApp.useApp()
  const [phase, setPhase] = useState<Phase>('lobby')
  const [queueNumber, setQueueNumber] = useState(0)
  const [app, setApp] = useState<Application | null>(null)
  const [stats, setStats] = useState<CertStats>({ waitedMs: 0, totalMs: 0, stampsUsed: 0, rejections: 0, formReturns: 0 })
  const [certNo, setCertNo] = useState('')
  const [muted, setMute] = useState(false)
  const [round, setRound] = useState(1)
  const startedAt = useRef(0)

  useEffect(() => setMuted(muted), [muted])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [phase])

  const phaseIdx = PHASES.findIndex((p) => p.key === phase)

  const restart = () => {
    setRound((r) => r + 1)
    setPhase('lobby')
    message.info('Form 27-C requires a new queue number. Please take a number. Your details have been kept, which is unusual.')
  }

  return (
    <div className="fb-root">
      <div className="fb-tube" aria-hidden />
      <header className="fb-header">
        <div className="fb-brand">
          <Crest />
          <div>
            <div className="fb-ministry">MINISTRY OF UNNECESSARY PAPERWORK</div>
            <div className="fb-bureau">Form Bureau · Sub-Bureau of Sub-Forms · Est. 1971 (pending approval)</div>
          </div>
        </div>
        <div className="fb-header-right">
          <WallClock />
          <button type="button" className="fb-mute" onClick={() => setMute((m) => !m)} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
            {muted ? <StopOutlined /> : <SoundOutlined />}
          </button>
          <a className="fb-lab" href="../../">
            <HomeOutlined /> Bonkers Lab
          </a>
        </div>
      </header>

      <nav className="fb-tabs" aria-label="Progress">
        {PHASES.map((p, i) => (
          <div key={p.key} className={`fb-tab${i === phaseIdx ? ' is-current' : ''}${i < phaseIdx ? ' is-done' : ''}`}>
            <span className="fb-tab-num">{i + 1}</span>
            <span className="fb-tab-label">{p.label}</span>
          </div>
        ))}
      </nav>

      <div className="fb-layout">
        <aside className="fb-posters is-left" aria-hidden>
          {POSTERS.slice(0, 3).map((p) => (
            <div key={p.big} className={`fb-poster is-${p.tone}`}>
              <b>{p.big}</b>
              <span>{p.small}</span>
            </div>
          ))}
        </aside>

        <main className="fb-main">
          {phase === 'lobby' && (
            <>
              <div className="fb-intro">
                <h1>{round > 1 ? 'Form 27-C: Application for a Stamp' : 'Welcome to the Form Bureau'}</h1>
                <p>
                  {round > 1
                    ? 'You have permission to apply for a stamp. To apply for it, please take a new number and fill in Form 27-B again, which is what Form 27-C is.'
                    : 'Here you may apply for permission to apply for a stamp. The process is simple: take a number, wait, fill in Form 27-B in triplicate, stamp it, and be rejected until you are approved.'}
                </p>
              </div>
              <Lobby
                key={round}
                onDone={(num, waited) => {
                  setQueueNumber(num)
                  startedAt.current = Date.now() - waited
                  setStats({ waitedMs: waited, totalMs: 0, stampsUsed: 0, rejections: 0, formReturns: 0 })
                  setPhase('form')
                }}
              />
            </>
          )}

          {phase === 'form' && (
            <FormSteps
              key={round}
              queueNumber={queueNumber}
              initial={app ?? undefined}
              onSubmit={(a, returns) => {
                setApp(a)
                setStats((s) => ({ ...s, formReturns: returns }))
                setPhase('stamps')
                message.success('Three copies made. The carbon paper is exhausted.')
              }}
            />
          )}

          {phase === 'stamps' && app && (
            <Triplicate
              app={app}
              queueNumber={queueNumber}
              onDone={(used) => {
                setStats((s) => ({ ...s, stampsUsed: used }))
                setPhase('review')
              }}
            />
          )}

          {phase === 'review' && app && (
            <Clerk
              app={app}
              queueNumber={queueNumber}
              onApproved={(rejections) => {
                setStats((s) => ({ ...s, rejections, totalMs: Date.now() - startedAt.current }))
                setCertNo(certificateNumber(queueNumber))
                setPhase('certificate')
              }}
            />
          )}

          {phase === 'certificate' && app && <Certificate app={app} queueNumber={queueNumber} certNo={certNo} stats={stats} onRestart={restart} />}
        </main>

        <aside className="fb-posters is-right" aria-hidden>
          {POSTERS.slice(3).map((p) => (
            <div key={p.big} className={`fb-poster is-${p.tone}`}>
              <b>{p.big}</b>
              <span>{p.small}</span>
            </div>
          ))}
        </aside>
      </div>

      <footer className="fb-footer">Form Bureau · Part of the Bonkers Lab · This footer has been filed in triplicate</footer>
    </div>
  )
}

export default function App() {
  return (
    <AntApp>
      <Bureau />
    </AntApp>
  )
}
