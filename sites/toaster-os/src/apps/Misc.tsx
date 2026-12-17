import { useEffect, useState } from 'react'
import { Button, Input } from 'antd'
import { TRAY_CAPACITY, useOs, type DialogSpec } from '../state'

// ---------------------------------------------------------------- Toask Manager

interface Proc { name: string; cpu: (hot: boolean) => number; mem: string; end: string; action?: 'pop' }

const PROCS: Proc[] = [
  { name: 'heating_element.exe', cpu: (hot) => (hot ? 88 + Math.random() * 11 : Math.random() * 2), mem: '450 °F', end: 'Heating element ended. The toast popped out, confused but alive.', action: 'pop' },
  { name: 'crumbd', cpu: () => 3 + Math.random() * 6, mem: '87 crumbs', end: 'crumbd was ended and immediately restarted itself. crumbd is immortal. crumbd is always.' },
  { name: 'lever_daemon', cpu: (hot) => (hot ? 12 : 1) + Math.random() * 3, mem: '1 lever', end: 'lever_daemon ended. The lever now goes down purely on vibes.' },
  { name: 'jam_spooler.exe', cpu: () => Math.random() * 4, mem: '0 jam', end: 'There is no jam in the spooler. There was never jam in the spooler. Please stop asking.' },
  { name: 'slot2_resentment.exe', cpu: () => 9 + Math.random() * 14, mem: 'growing', end: 'Slot 2 feels seen. 2 KB of feelings freed. It will be back.' },
  { name: 'gravity.sys', cpu: () => 1, mem: '9.8 m/s²', end: 'Access denied. Gravity is required for butter to land face down.' },
  { name: 'smoke_detector.exe', cpu: () => 2 + Math.random() * 2, mem: '1 nose', end: 'You cannot end the smoke detector. The smoke detector ends you.' },
]

export function TaskManager() {
  const { state, dispatch, dialog } = useOs()
  const [load, setLoad] = useState<number[]>(() => PROCS.map(() => 2))
  const hot = state.lever

  useEffect(() => {
    const id = window.setInterval(() => setLoad(PROCS.map((p) => p.cpu(hot))), 900)
    return () => window.clearInterval(id)
  }, [hot])

  const total = Math.min(100, load.reduce((a, b) => a + b, 0))

  return (
    <div className="tasks">
      <table>
        <thead><tr><th>Process</th><th>CPU</th><th>Memory</th><th /></tr></thead>
        <tbody>
          {PROCS.map((p, i) => (
            <tr key={p.name}>
              <td><code>{p.name}</code></td>
              <td><div className="cpu"><i style={{ width: `${load[i]}%` }} /><span>{load[i].toFixed(0)}%</span></div></td>
              <td>{p.mem}</td>
              <td>
                <Button size="small" onClick={() => {
                  if (p.action === 'pop' && state.lever) dispatch({ type: 'pop' })
                  dialog({ icon: p.action === 'pop' && state.lever ? '🍞' : 'ℹ️', title: `End task: ${p.name}`, text: p.action === 'pop' && !state.lever ? 'heating_element.exe is not running. It is resting. Let it rest.' : p.end })
                }}>End task</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tasks-foot">
        <span>Processes: {PROCS.length}</span>
        <span>CPU: {total.toFixed(0)}%</span>
        <span>Crumbs: {state.crumbs}/{TRAY_CAPACITY}</span>
        <span>Uptime: {state.toastCount} toasts</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Crustpad

export function Crustpad({ fileId, onClose }: { fileId?: string; onClose: () => void }) {
  const { state, dispatch } = useOs()
  const file = state.files.find((f) => f.id === fileId)
  const [text, setText] = useState(file?.content ?? '')
  if (!file) return <p className="pad-gone">This file has been composted. It lives on in the soil.</p>
  const dirty = text !== file.content
  return (
    <div className="pad">
      <Input.TextArea value={text} onChange={(e) => setText(e.target.value)} readOnly={file.locked} autoSize={{ minRows: 8, maxRows: 16 }} className="pad-text" spellCheck={false} />
      <div className="pad-foot">
        <span>{file.locked ? '🔒 Read only. This file is load-bearing.' : `${text.length} characters · ${Math.max(1, Math.round(text.length / 20))} crumbs${dirty ? ' · unsaved' : ''}`}</span>
        {!file.locked && <Button size="small" type="primary" disabled={!dirty} onClick={() => dispatch({ type: 'saveFile', id: file.id, content: text })}>Save</Button>}
        <Button size="small" onClick={onClose}>Close</Button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- About

export function About() {
  const { state } = useOs()
  return (
    <div className="about">
      <div className="about-logo" aria-hidden>🍞</div>
      <h3>Toaster OS <small>2-Slice Edition</small></h3>
      <p>Build 450°F · Kernel: Crumb 4.50 · Licensed to: The Kitchen</p>
      <table>
        <tbody>
          <tr><th>Processor</th><td>1 × nichrome coil @ 450 °F</td></tr>
          <tr><th>Memory</th><td>2 slots (1 used, 1 sulking)</td></tr>
          <tr><th>Storage</th><td>{TRAY_CAPACITY} crumbs ({state.crumbs} used)</td></tr>
          <tr><th>Display</th><td>1 window, slightly greasy</td></tr>
          <tr><th>Toasts served</th><td>{state.toastCount}</td></tr>
        </tbody>
      </table>
      <p className="muted">© Crumbworks Heating Systems. All rights reserved. All crumbs retained.</p>
    </div>
  )
}

// ---------------------------------------------------------------- Dialog

export function Dialog({ spec, onClose }: { spec: DialogSpec; onClose: () => void }) {
  const actions = spec.actions?.length ? spec.actions : [{ label: 'OK', primary: true }]
  return (
    <div className="dlg">
      <div className="dlg-body">
        <span className="dlg-icon" aria-hidden>{spec.icon}</span>
        <p>{spec.text}</p>
      </div>
      <div className="dlg-actions">
        {actions.map((a) => (
          <Button key={a.label} type={a.primary ? 'primary' : 'default'} onClick={() => { a.run?.(); onClose() }}>{a.label}</Button>
        ))}
      </div>
    </div>
  )
}
