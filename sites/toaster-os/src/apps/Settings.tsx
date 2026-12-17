import type { ReactNode } from 'react'
import { Segmented, Select, Slider, Switch, Tabs } from 'antd'
import { useOs, type Settings as S } from '../state'
import { BREADS, targetFor, type BreadId } from '../toaster'

const LEVEL_WORDS = ['', 'Barely', 'Shy', 'Blushing', 'Warm', 'Golden', 'Golden+', 'Bold', 'Crunchy', 'Brave', 'Reckless', 'THIS ONE GOES TO 11']
const FORCE_WORDS = ['', 'Polite', 'Gentle', 'Perky', 'Bouncy', 'Peppy', 'Springy', 'Sporty', 'Spicy', 'Ejector seat', 'Low orbit']

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="set-row">
      <div className="set-label">
        <b>{label}</b>
        {hint && <small>{hint}</small>}
      </div>
      <div className="set-control">{children}</div>
    </div>
  )
}

export default function Settings() {
  const { state, dispatch } = useOs()
  const s = state.settings
  const set = (patch: Partial<S>) => dispatch({ type: 'settings', patch })

  return (
    <div className="settings">
      <Tabs
        size="small"
        items={[
          {
            key: 'browning',
            label: '🍞 Browning',
            children: (
              <>
                <Row label={`Browning level: ${s.level} · ${LEVEL_WORDS[s.level]}`} hint={isFinite(targetFor(s.level)) ? `Pops at ${targetFor(s.level)} toastons. Golden is 58–78.` : 'Never pops on its own. The smoke alarm has been informed.'}>
                  <Slider
                    min={1}
                    max={11}
                    value={s.level}
                    onChange={(v) => set({ level: v })}
                    marks={{ 1: '1', 5: '5', 10: '10', 11: { style: { color: '#d32f2f', fontWeight: 700 }, label: '11🔥' } }}
                    tooltip={{ formatter: (v) => LEVEL_WORDS[v ?? 0] }}
                  />
                </Row>
                <Row label="Auto-pop" hint="Recommended by 4 out of 5 slices. The fifth slice is no longer with us.">
                  <Switch checked={s.autoPop} onChange={(v) => set({ autoPop: v })} checkedChildren="ON" unCheckedChildren="TRUST ME" />
                </Row>
                <Row label="Bagel Mode" hint="Toasts the cut side only, the way bagels have asked us to for centuries.">
                  <Switch checked={s.bagelMode} onChange={(v) => set({ bagelMode: v })} />
                </Row>
                <Row label="Default bread" hint="What gets loaded when you press the lever on an empty slot.">
                  <Select<BreadId> value={s.bread} onChange={(v) => set({ bread: v })} options={BREADS.map((b) => ({ value: b.id, label: `${b.emoji} ${b.name}` }))} style={{ width: '100%' }} />
                </Row>
              </>
            ),
          },
          {
            key: 'hardware',
            label: '🔌 Hardware',
            children: (
              <>
                <Row label={`Voltage: ${s.voltage} V`} hint={s.voltage > 200 ? 'Toasting faster than is legal in most kitchens.' : s.voltage < 90 ? 'Toast will be ready at some point this week.' : 'A sensible, kitchen-approved number.'}>
                  <Slider min={60} max={240} step={10} value={s.voltage} onChange={(v) => set({ voltage: v })} marks={{ 60: 'Sad', 120: 'Kitchen', 230: 'Abroad', 240: '⚡' }} />
                </Row>
                <Row label={`Pop-up force: ${s.popForce} · ${FORCE_WORDS[s.popForce]}`} hint={s.popForce >= 9 ? 'Toast will leave the window and land on the desktop. Possibly the ceiling.' : 'How enthusiastically the toast is presented to you.'}>
                  <Slider min={1} max={10} value={s.popForce} onChange={(v) => set({ popForce: v })} marks={{ 1: '1', 5: '5', 9: '🚀', 10: '🛰️' }} />
                </Row>
                <Row label={`Smoke alarm sensitivity: ${s.sensitivity} ppm`} hint="Low numbers are nervous. High numbers have seen things.">
                  <Slider min={20} max={90} step={5} value={s.sensitivity} onChange={(v) => set({ sensitivity: v })} marks={{ 20: 'Nervous', 55: 'Calm', 90: 'Stoic' }} />
                </Row>
                <Row label="Alarm sound" hint="A beep at roughly the pitch of disappointment.">
                  <Switch checked={s.sound} onChange={(v) => set({ sound: v })} />
                </Row>
              </>
            ),
          },
          {
            key: 'desktop',
            label: '🖥️ Desktop',
            children: (
              <>
                <Row label="Theme" hint="Burnt is the dark mode. Some say it is the only mode.">
                  <Segmented value={s.theme} onChange={(v) => set({ theme: v as S['theme'] })} options={[{ value: 'golden', label: '🌞 Golden' }, { value: 'burnt', label: '🌑 Burnt' }]} />
                </Row>
                <Row label="Wallpaper">
                  <Segmented value={s.wallpaper} onChange={(v) => set({ wallpaper: v as S['wallpaper'] })} options={[{ value: 'wheat', label: 'Wheat field' }, { value: 'gingham', label: 'Gingham' }, { value: 'void', label: 'The Void' }]} />
                </Row>
                <Row label="Screen saver" hint="Unavailable. The screen does not need saving. The toast does.">
                  <Switch disabled checked={false} />
                </Row>
              </>
            ),
          },
        ]}
      />
    </div>
  )
}
