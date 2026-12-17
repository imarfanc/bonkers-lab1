import { useEffect, useRef, useState } from 'react'
import { App as AntApp, Button } from 'antd'
import { BellOutlined, BookOutlined, QuestionOutlined } from '@ant-design/icons'
import { ESTIMATES, PAMPHLETS, QUEUE_UPDATES, fmtNumber, randomQueueNumber } from './bureau'
import { sfx } from './sfx'

const SERVED = [
  'They have been served.',
  'They declined.',
  'They have been served in absentia.',
  'They turned out to be a pigeon.',
  'They asked to be called again, later, more gently.',
  'They have been sent to the back for being too punctual.',
]

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]

interface Update {
  id: number
  text: string
  time: string
}

function clockTime(offsetMin: number) {
  const m = 9 * 60 + offsetMin
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export default function Lobby({ onDone }: { onDone: (num: number, waitedMs: number) => void }) {
  const { message } = AntApp.useApp()
  const [mine, setMine] = useState<number | null>(null)
  const [current, setCurrent] = useState(0)
  const [updates, setUpdates] = useState<Update[]>([])
  const [called, setCalled] = useState(false)
  const [sighCooldown, setSighCooldown] = useState(false)
  const [estimate, setEstimate] = useState(ESTIMATES[0])
  const currentRef = useRef(0)
  const takenAt = useRef(0)
  const serial = useRef(0)

  const push = (text: string) => {
    serial.current += 1
    const id = serial.current
    setUpdates((u) => [{ id, text, time: clockTime(id) }, ...u].slice(0, 8))
  }

  const advance = (boost: boolean) => {
    if (mine === null) return
    const c = currentRef.current
    let next = c + 1
    let text: string
    if (!boost && Math.random() < 0.12 && mine - c > 4) {
      next = c - 1
      text = `The board went back to ${fmtNumber(next)}. This is normal and has been pre-approved.`
    } else if (Math.random() < 0.45) {
      text = pick(QUEUE_UPDATES)
    } else {
      text = `Now serving ${fmtNumber(next)}. ${pick(SERVED)}`
    }
    currentRef.current = next
    setCurrent(next)
    setEstimate(pick(ESTIMATES))
    if (next >= mine) {
      setCalled(true)
      sfx.ding()
      push(`NOW SERVING ${fmtNumber(mine)}. Please proceed to Window 4 (of 3).`)
    } else {
      push(text)
    }
  }

  const advanceRef = useRef(advance)
  useEffect(() => {
    advanceRef.current = advance
  })

  useEffect(() => {
    if (mine === null || called) return
    const id = window.setInterval(() => advanceRef.current(false), 2300)
    return () => window.clearInterval(id)
  }, [mine, called])

  useEffect(() => {
    if (!sighCooldown) return
    const id = window.setTimeout(() => setSighCooldown(false), 1400)
    return () => window.clearTimeout(id)
  }, [sighCooldown])

  const take = () => {
    const n = randomQueueNumber()
    currentRef.current = n - 11
    setCurrent(n - 11)
    setMine(n)
    takenAt.current = Date.now()
    sfx.tear()
    serial.current += 1
    setUpdates([{ id: serial.current, text: `You are number ${fmtNumber(n)}. Please remember it. Do not tell it to anyone.`, time: clockTime(0) }])
  }

  const sigh = () => {
    setSighCooldown(true)
    if (Math.random() < 0.6) {
      push('An audible sigh was detected. The queue has moved forward out of embarrassment.')
      advance(true)
    } else {
      message.info('Your sigh has been noted and placed at the back of the queue.')
    }
  }

  const ahead = mine === null ? 0 : Math.max(0, mine - current)

  return (
    <div className="fb-lobby">
      <div className="fb-lobby-grid">
        <div className="fb-dispenser-wrap">
          <div className="fb-dispenser">
            <div className="fb-dispenser-sign">TAKE A NUMBER</div>
            <div className="fb-dispenser-sub">ONE (1) NUMBER PER APPLICANT</div>
            <button className="fb-dispenser-button" onClick={take} disabled={mine !== null} aria-label="Take a number">
              <span />
            </button>
            <div className="fb-dispenser-slot" />
          </div>
          {mine !== null && (
            <div className="fb-ticket" key={mine}>
              <div className="fb-ticket-top">MINISTRY OF UNNECESSARY PAPERWORK</div>
              <div className="fb-ticket-num">{fmtNumber(mine)}</div>
              <div className="fb-ticket-foot">PLEASE WAIT UNTIL YOUR NUMBER IS CALLED. THEN WAIT.</div>
            </div>
          )}
        </div>

        <div className="fb-board-wrap">
          <div className={`fb-board${called ? ' is-called' : ''}`}>
            <div className="fb-board-label">NOW SERVING</div>
            <div className="fb-board-num" key={current}>
              {mine === null ? 'B-0---' : fmtNumber(current)}
            </div>
            <div className="fb-board-window">{called ? '→ WINDOW 4 OF 3' : 'WINDOW 4 OF 3'}</div>
          </div>

          {mine === null ? (
            <p className="fb-lobby-hint">Please take a number to begin waiting. Applicants who wait without a number are waiting unofficially and will be asked to wait again.</p>
          ) : called ? (
            <div className="fb-called">
              <p>
                <b>{fmtNumber(mine)}</b>, that's you. Window 4 is the one between Window 3 and the wall.
              </p>
              <Button type="primary" size="large" icon={<BellOutlined />} onClick={() => onDone(mine, Date.now() - takenAt.current)}>
                Approach Window 4 (of 3)
              </Button>
            </div>
          ) : (
            <>
              <table className="fb-wait-table">
                <tbody>
                  <tr><th>Your number</th><td>{fmtNumber(mine)}</td></tr>
                  <tr><th>Ahead of you</th><td>{ahead} {ahead === 1 ? 'person' : 'people'} and a pigeon</td></tr>
                  <tr><th>Estimated wait</th><td>{estimate}</td></tr>
                </tbody>
              </table>
              <div className="fb-wait-actions">
                <Button onClick={sigh} disabled={sighCooldown}>😮‍💨 Sigh audibly</Button>
                <Button icon={<BookOutlined />} onClick={() => message.info(`You read "${pick(PAMPHLETS)}". You feel no more informed.`)}>Read a pamphlet</Button>
                <Button icon={<QuestionOutlined />} onClick={() => message.warning(`A clerk says the wait is ${pick(ESTIMATES)}. Then the clerk leaves.`)}>Ask how long</Button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="fb-updates">
        <div className="fb-updates-head">QUEUE BULLETIN · UPDATED CONSTANTLY, READ RARELY</div>
        {updates.length === 0 ? (
          <div className="fb-update is-empty">No bulletins yet. This is itself a bulletin.</div>
        ) : (
          updates.map((u) => (
            <div key={u.id} className="fb-update">
              <span className="fb-update-time">{u.time}</span>
              <span className="fb-typed">{u.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
