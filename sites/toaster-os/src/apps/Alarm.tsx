import { Button, Progress } from 'antd'
import { useOs } from '../state'

const FALSE_ALARMS = [
  'Someone said the word “crispy” in the next room.',
  'A candle was lit three houses away.',
  'Steam from a kettle that was minding its own business.',
  'A very warm opinion about butter.',
  'Toast #0, which was a dream.',
]

export default function Alarm() {
  const { state, dispatch } = useOs()
  const { smoke, smokeHist, alarm, alarmTest, settings } = state
  const W = 300
  const H = 90
  const max = Math.max(settings.sensitivity * 1.25, ...smokeHist, 10)
  const pts = smokeHist.map((v, i) => `${((i / (smokeHist.length - 1)) * W).toFixed(1)},${(H - (v / max) * H).toFixed(1)}`).join(' ')
  const ty = H - (settings.sensitivity / max) * H
  const pct = Math.min(100, Math.round((smoke / settings.sensitivity) * 100))

  return (
    <div className={`alarm-app ${alarm ? 'ringing' : ''}`}>
      <div className="alarm-top">
        <div className={`siren ${alarm ? 'on' : ''}`} aria-hidden>🚨</div>
        <div>
          <b className="alarm-state">{alarm ? (alarmTest ? 'TEST IN PROGRESS' : 'SMOKE DETECTED') : 'ARMED · Watching your toast'}</b>
          <p>Trips at {settings.sensitivity} ppm. Change it in Browning Settings, if you dare.</p>
        </div>
        <Progress type="dashboard" percent={pct} size={78} strokeColor={pct > 80 ? '#e53935' : pct > 40 ? '#fb8c00' : '#43a047'} format={() => `${smoke.toFixed(0)}ppm`} />
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="smoke-chart" preserveAspectRatio="none" role="img" aria-label="Smoke over the last 30 seconds">
        <line x1={0} x2={W} y1={ty} y2={ty} className="smoke-threshold" />
        <polygon points={`0,${H} ${pts} ${W},${H}`} className="smoke-area" />
        <polyline points={pts} className="smoke-line" />
      </svg>
      <small className="muted">Smoke, last 30 seconds. Dashed line: the point of no return.</small>

      <div className="alarm-actions">
        <Button onClick={() => dispatch({ type: 'testAlarm' })} disabled={alarm}>Test alarm</Button>
        <Button type="primary" danger disabled={!alarm || alarmTest} onClick={() => dispatch({ type: 'towel' })}>🧺 Wave tea towel</Button>
      </div>

      <div className="alarm-log">
        <b>Recent false alarms</b>
        <ul>
          {FALSE_ALARMS.slice(0, 3 + (state.toastCount % 3)).map((f) => <li key={f}>{f}</li>)}
        </ul>
      </div>
    </div>
  )
}
