import { useEffect, useMemo, useReducer, useRef, useState, type Dispatch } from 'react'
import { App as AntApp, Badge, Button, Drawer, Grid, Input, Modal, Rate, Tag, Tooltip } from 'antd'
import {
  ClockCircleOutlined,
  FieldTimeOutlined,
  HomeOutlined,
  PoweroffOutlined,
  RiseOutlined,
  SendOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import TimelineGraph from './TimelineGraph'
import { MAX_OPEN, SHIFT_SECONDS, initialGame, reducer, shiftClock, type Action, type Game, type LogEntry } from './game'
import { CATEGORIES, CATEGORY, SEVERITY_LABEL, UNIVERSAL_MACRO, formatSla, futureSelfReview, type Category, type Ticket } from './tickets'

type Filter = 'open' | 'p1' | 'resolved' | Category

const SEV_COLOR = { 1: '#f87171', 2: '#fb923c', 3: '#38bdf8', 4: '#64748b' } as const
const OUTCOME_TEXT = { great: 'Healed cleanly', ok: 'Resolved (slightly wonky)', backfire: 'Backfired' } as const

function slaLeft(t: Ticket, now: number) {
  return t.sla - (now - t.createdAt) / 1000
}

function SlaRing({ t, now, size = 34 }: { t: Ticket; now: number; size?: number }) {
  const left = slaLeft(t, now)
  const frac = Math.max(0, Math.min(1, left / t.sla))
  const r = size / 2 - 3
  const c = 2 * Math.PI * r
  const color = left < 0 ? '#f87171' : frac < 0.35 ? '#fbbf24' : '#22d3ee'
  return (
    <svg width={size} height={size} className={`pd-ring${left < 0 ? ' is-late' : ''}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#1e293b" strokeWidth={3} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={3}
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - frac)}
        strokeLinecap="round"
        transform={`translate(${size} 0) scale(-1 1) rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  )
}

function SlaText({ t, now }: { t: Ticket; now: number }) {
  const left = slaLeft(t, now)
  return <span className={`pd-sla mono${left < 0 ? ' is-late' : left < t.sla * 0.35 ? ' is-warn' : ''}`}>↺ {formatSla(left)}</span>
}

function StabilityMeter({ value }: { value: number }) {
  const segs = 20
  const lit = Math.round((value / 100) * segs)
  const tone = value > 60 ? 'ok' : value > 30 ? 'warn' : 'bad'
  return (
    <Tooltip title="Timeline stability. Open tickets fray it. Solved tickets heal it. At zero, reality resets to factory settings.">
      <div className={`pd-meter is-${tone}`}>
        <span className="pd-meter-label">Timeline stability</span>
        <div className="pd-meter-bar">
          {Array.from({ length: segs }, (_, i) => <i key={i} className={i < lit ? 'on' : ''} />)}
        </div>
        <span className="pd-meter-value mono">{Math.round(value)}%</span>
      </div>
    </Tooltip>
  )
}

function TicketRow({ t, now, selected, onClick }: { t: Ticket; now: number; selected: boolean; onClick: () => void }) {
  const cat = CATEGORY[t.category]
  return (
    <button className={`pd-row${selected ? ' is-selected' : ''}${t.status !== 'open' ? ' is-closed' : ''}`} onClick={onClick} style={{ ['--sev' as string]: SEV_COLOR[t.severity] }}>
      <span className="pd-row-emoji" aria-hidden>{cat.emoji}</span>
      <span className="pd-row-main">
        <span className="pd-row-top">
          <span className="mono pd-id">{t.id}</span>
          <span className="pd-sev mono">P{t.severity}</span>
          {t.pending && <span className="pd-typing-chip">typing…</span>}
        </span>
        <span className="pd-row-subject">{t.subject}</span>
        <span className="pd-row-meta">{t.customer.name} · {t.customer.era}</span>
      </span>
      <span className="pd-row-sla">
        {t.status === 'open' ? (
          <>
            <SlaRing t={t} now={now} size={28} />
            <SlaText t={t} now={now} />
          </>
        ) : (
          <Tag color={t.status === 'escalated' ? 'purple' : t.outcome === 'great' ? 'green' : 'cyan'} style={{ marginInlineEnd: 0 }}>
            {t.status === 'escalated' ? 'Tier ∞' : 'Solved'}
          </Tag>
        )}
      </span>
    </button>
  )
}

function TicketDetail({ t, now, dispatch }: { t: Ticket; now: number; dispatch: Dispatch<Action> }) {
  const cat = CATEGORY[t.category]
  const [draft, setDraft] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)
  const busy = !!t.pending
  const open = t.status === 'open'

  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [t.messages.length, busy])

  const send = () => {
    if (!draft.trim()) return
    dispatch({ type: 'custom', id: t.id, text: draft, now: Date.now() })
    setDraft('')
  }

  const left = slaLeft(t, now)

  return (
    <div className="pd-detail">
      <div className="pd-detail-head">
        <div className="pd-detail-tags">
          <span className="mono pd-id">{t.id}</span>
          <Tag color={t.severity === 1 ? 'red' : t.severity === 2 ? 'orange' : t.severity === 3 ? 'blue' : 'default'}>{SEVERITY_LABEL[t.severity]}</Tag>
          <Tag>{cat.emoji} {cat.label}</Tag>
          {t.attempts > 0 && <Tag color="gold">Attempt {t.attempts + (open ? 1 : 0)}</Tag>}
        </div>
        <h2 className="pd-subject">{t.subject}</h2>
      </div>

      <div className="pd-customer">
        <span className="pd-avatar" aria-hidden>{t.customer.avatar}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="pd-cust-name">{t.customer.name}</div>
          <div className="pd-cust-era">Calling from <b>{t.customer.era}</b> · Loyal customer since next year</div>
        </div>
        {open && (
          <div className="pd-sla-box">
            <SlaRing t={t} now={now} size={42} />
            <div>
              <SlaText t={t} now={now} />
              <div className="pd-sla-note">{left < 0 ? 'breached in the future' : 'until it was due'}</div>
            </div>
          </div>
        )}
      </div>

      <div className="pd-thread" ref={threadRef}>
        {t.messages.map((m, i) => (
          <div key={i} className={`pd-msg is-${m.from}`}>
            {m.from !== 'system' && <span className="pd-msg-who">{m.from === 'customer' ? t.customer.name : 'You (Agent #0)'}</span>}
            <span className="pd-msg-text">{m.text}</span>
          </div>
        ))}
        {busy && (
          <div className="pd-msg is-customer is-typing">
            <span className="pd-msg-who">{t.customer.name} is typing from {t.customer.era}</span>
            <span className="pd-dots"><i /><i /><i /></span>
          </div>
        )}
      </div>

      {open ? (
        <div className="pd-actions">
          <div className="pd-section-title">Canned fixes <span className="pd-kbd-hint">press 1–4</span></div>
          <div className="pd-fixes">
            {cat.fixes.map((f, i) => (
              <button key={f.id} className="pd-fix" disabled={busy} onClick={() => dispatch({ type: 'fix', id: t.id, fixId: f.id, now: Date.now() })}>
                <kbd>{i + 1}</kbd>
                <span>
                  <span className="pd-fix-label">{f.label}</span>
                  <span className="pd-fix-hint">{f.hint}</span>
                </span>
              </button>
            ))}
          </div>
          <button className="pd-fix is-macro" disabled={busy} onClick={() => dispatch({ type: 'fix', id: t.id, fixId: UNIVERSAL_MACRO.id, now: Date.now() })}>
            <kbd>M</kbd>
            <span>
              <span className="pd-fix-label">{UNIVERSAL_MACRO.label}</span>
              <span className="pd-fix-hint">{UNIVERSAL_MACRO.hint}</span>
            </span>
          </button>

          <div className="pd-section-title" style={{ marginTop: 14 }}>Custom reply</div>
          <Input.TextArea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={busy}
            autoSize={{ minRows: 2, maxRows: 5 }}
            placeholder="Dear customer, I'm sorry your hand is see-through…"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send()
            }}
          />
          <div className="pd-reply-bar">
            <span className="pd-tip">Customers like apologies and words that sound like the fix. ⌘/Ctrl+Enter sends.</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <Tooltip title="Sends it to your future self. They may send it back.">
                <Button disabled={busy} icon={<RiseOutlined />} onClick={() => dispatch({ type: 'escalate', id: t.id, now: Date.now() })}>
                  Tier ∞
                </Button>
              </Tooltip>
              <Button type="primary" icon={<SendOutlined />} disabled={busy || !draft.trim()} onClick={send}>
                Send
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className={`pd-result is-${t.status === 'escalated' ? 'escalated' : t.outcome}`}>
          {t.status === 'escalated' ? (
            <>
              <b>Escalated to Tier ∞.</b> Your future self has it now. They remember doing this to you, and they are not thrilled.
            </>
          ) : (
            <>
              <b>{OUTCOME_TEXT[t.outcome ?? 'ok']}.</b> Handle time{' '}
              <span className="mono">-{Math.round(((t.resolvedAt ?? now) - t.createdAt) / 1000)}s</span>.
              <div style={{ marginTop: 6 }}>
                Customer rating: <Rate disabled value={t.outcome === 'great' ? 5 : 3} style={{ fontSize: 14 }} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function LogList({ log }: { log: LogEntry[] }) {
  return (
    <div className="pd-log">
      {log.slice(0, 14).map((e) => (
        <div key={e.id} className={`pd-log-line is-${e.tone}`}>
          <span className="mono pd-log-time">{new Date(e.at).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' })}</span>
          <span>{e.text}</span>
        </div>
      ))}
    </div>
  )
}

function Summary({ g, onRestart }: { g: Game; onRestart: () => void }) {
  const { stats } = g
  const solved = stats.great + stats.ok
  const avgHandle = stats.handleTimes.length ? stats.handleTimes.reduce((a, b) => a + b, 0) / stats.handleTimes.length : 0
  const csat = stats.csat.length ? stats.csat.reduce((a, b) => a + b, 0) / stats.csat.length : 0
  const score = solved * 10 + stats.great * 5 - stats.backfire * 6 + g.stability / 2 - (g.collapsed ? 60 : 0)
  const grade = score > 150 ? 'S' : score > 110 ? 'A' : score > 75 ? 'B' : score > 40 ? 'C' : score > 10 ? 'D' : 'Ω'
  const rows: [string, string][] = [
    ['Tickets solved', String(solved)],
    ['Healed cleanly', String(stats.great)],
    ['Backfires', String(stats.backfire)],
    ['Sent to Tier ∞', String(stats.escalated)],
    ['Average handle time', `-${Math.round(avgHandle)}s`],
    ['Customer rating', csat ? `${csat.toFixed(1)} / 5` : 'nobody rated you (yet)'],
    ['Final stability', `${Math.round(g.stability)}%`],
    ['Lowest stability', `${Math.round(stats.minStability)}%`],
  ]
  return (
    <div className="pd-summary">
      <div className="pd-summary-grade">
        <span className="pd-grade mono">{grade}</span>
        <div>
          <div className="pd-summary-title">{g.collapsed ? 'The timeline collapsed' : 'End of shift report'}</div>
          <div className="pd-muted">{g.collapsed ? 'Reality has been reset to factory settings. Some of the furniture is different.' : 'You clocked out at 09:00, which is when you clocked in.'}</div>
        </div>
      </div>
      <table className="pd-table">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th>{k}</th>
              <td className="mono">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <blockquote className="pd-quote">
        <div className="pd-quote-who">Performance review from your future self</div>“{futureSelfReview(g.stability, stats.great, stats.backfire, g.collapsed)}”
      </blockquote>
      <Button type="primary" block size="large" icon={<FieldTimeOutlined />} onClick={onRestart}>
        Start another shift (yesterday)
      </Button>
    </div>
  )
}

function Desk() {
  const [g, dispatch] = useReducer(reducer, undefined, initialGame)
  const [filter, setFilter] = useState<Filter>('open')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const screens = Grid.useBreakpoint()
  const wide = !!screens.lg
  const { message } = AntApp.useApp()
  const shownLog = useRef(0)

  useEffect(() => {
    if (g.phase !== 'shift') return
    const id = window.setInterval(() => dispatch({ type: 'tick', now: Date.now() }), 250)
    return () => window.clearInterval(id)
  }, [g.phase])

  // Toast the big moments from the event log.
  useEffect(() => {
    const fresh = g.log.filter((e) => e.id > shownLog.current)
    if (!fresh.length) return
    shownLog.current = g.log[0].id
    for (const e of fresh.slice(0, 2)) {
      if (e.tone === 'good') message.success(e.text)
      else if (e.tone === 'bad') message.error(e.text)
    }
  }, [g.log, message])

  const now = g.now
  const open = g.tickets.filter((t) => t.status === 'open')
  const visible = useMemo(() => {
    const list =
      filter === 'open'
        ? g.tickets.filter((t) => t.status === 'open')
        : filter === 'p1'
          ? g.tickets.filter((t) => t.status === 'open' && t.severity === 1)
          : filter === 'resolved'
            ? g.tickets.filter((t) => t.status !== 'open')
            : g.tickets.filter((t) => t.category === filter && t.status === 'open')
    return filter === 'resolved' ? list.sort((a, b) => (b.resolvedAt ?? 0) - (a.resolvedAt ?? 0)) : list.sort((a, b) => slaLeft(a, now) - slaLeft(b, now))
  }, [g.tickets, filter, now])

  const selected = g.tickets.find((t) => t.id === selectedId) ?? null

  // On desktop, always have something selected.
  useEffect(() => {
    if (!wide || g.phase !== 'shift') return
    if (!selected && visible.length) setSelectedId(visible[0].id)
  }, [wide, selected, visible, g.phase])

  const select = (id: string) => {
    setSelectedId(id)
    if (!wide) setDrawerOpen(true)
  }

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('input,textarea,[contenteditable]')) return
      if (g.phase !== 'shift' || e.metaKey || e.ctrlKey || e.altKey) return
      const idx = visible.findIndex((t) => t.id === selectedId)
      if (e.key === 'j' || e.key === 'ArrowDown') {
        const n = visible[Math.min(visible.length - 1, idx + 1)]
        if (n) setSelectedId(n.id)
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        const n = visible[Math.max(0, idx - 1)]
        if (n) setSelectedId(n.id)
      } else if (selected && selected.status === 'open') {
        const cat = CATEGORY[selected.category]
        const num = Number(e.key)
        if (num >= 1 && num <= cat.fixes.length) dispatch({ type: 'fix', id: selected.id, fixId: cat.fixes[num - 1].id, now: Date.now() })
        else if (e.key === 'm') dispatch({ type: 'fix', id: selected.id, fixId: UNIVERSAL_MACRO.id, now: Date.now() })
        else if (e.key === 'e') dispatch({ type: 'escalate', id: selected.id, now: Date.now() })
        else return
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [g.phase, visible, selectedId, selected])

  const graphTickets = g.tickets.filter((t) => t.status === 'open' || (t.resolvedAt !== undefined && now - t.resolvedAt < 1700))
  const elapsed = g.phase === 'intro' ? 0 : (now - g.startedAt) / 1000
  const solved = g.stats.great + g.stats.ok
  const avgHandle = g.stats.handleTimes.length ? g.stats.handleTimes.reduce((a, b) => a + b, 0) / g.stats.handleTimes.length : 0
  const glitch = g.phase === 'shift' ? (g.stability < 15 ? ' pd-glitch-2' : g.stability < 35 ? ' pd-glitch-1' : '') : ''

  const counts = (f: Filter) =>
    f === 'open' ? open.length : f === 'p1' ? open.filter((t) => t.severity === 1).length : f === 'resolved' ? g.tickets.length - open.length : open.filter((t) => t.category === f).length

  const queues: { key: Filter; label: string; icon: string }[] = [
    { key: 'open', label: 'Open queue', icon: '📥' },
    { key: 'p1', label: 'Reality-threatening', icon: '🚨' },
    ...CATEGORIES.map((c) => ({ key: c.key as Filter, label: c.label, icon: c.emoji })),
    { key: 'resolved', label: 'Solved & Tier ∞', icon: '✅' },
  ]

  const restart = () => {
    setSelectedId(null)
    setFilter('open')
    dispatch({ type: 'start', now: Date.now() })
  }

  return (
    <div className={`pd-root${glitch}`}>
      <header className="pd-header">
        <div className="pd-brand">
          <span className="pd-logo" aria-hidden>⏳</span>
          <div>
            <div className="pd-title">Paradox Desk</div>
            <div className="pd-subtitle">Tier 1 Temporal Support · Chronotours Unlimited</div>
          </div>
        </div>
        <div className="pd-header-mid">
          <StabilityMeter value={g.stability} />
          <Tooltip title={`The shift clock runs backwards from 17:00 to 09:00. ${SHIFT_SECONDS / 60} real minutes.`}>
            <div className="pd-clock">
              <ClockCircleOutlined className="pd-clock-icon" />
              <span className="mono">{shiftClock(elapsed)}</span>
            </div>
          </Tooltip>
        </div>
        <div className="pd-header-right">
          {g.phase === 'shift' && (
            <Button size="small" icon={<PoweroffOutlined />} onClick={() => dispatch({ type: 'end', now: Date.now() })}>
              {wide ? 'End shift' : 'End'}
            </Button>
          )}
          <a className="pd-lab" href="../../">
            <HomeOutlined /> Bonkers Lab
          </a>
        </div>
      </header>

      <div className="pd-kpis">
        <div className="pd-kpi"><span>Open</span><b className="mono">{open.length}<small>/{MAX_OPEN}</small></b></div>
        <div className="pd-kpi"><span>Solved</span><b className="mono">{solved}</b></div>
        <div className="pd-kpi"><span>Backfires</span><b className="mono">{g.stats.backfire}</b></div>
        <div className="pd-kpi"><span>Avg handle</span><b className="mono">-{Math.round(avgHandle)}s</b></div>
      </div>

      <section className="pd-graph-card">
        <div className="pd-graph-head">
          <span><ThunderboltOutlined /> Live timeline</span>
          <span className="pd-legend">
            <i style={{ background: '#22d3ee' }} /> fresh <i style={{ background: '#fbbf24' }} /> fraying <i style={{ background: '#f87171' }} /> breached <i style={{ background: '#34d399' }} /> healing
          </span>
        </div>
        <TimelineGraph tickets={graphTickets} stability={g.stability} selectedId={selectedId} onSelect={select} compact={!screens.md} />
      </section>

      <main className="pd-main">
        <aside className="pd-side">
          <div className="pd-section-title">Queues</div>
          <nav className="pd-queues">
            {queues.map((q) => (
              <button key={q.key} className={`pd-queue${filter === q.key ? ' is-active' : ''}`} onClick={() => setFilter(q.key)}>
                <span aria-hidden>{q.icon}</span>
                <span className="pd-queue-label">{q.label}</span>
                <Badge count={counts(q.key)} showZero={q.key === 'open'} color={q.key === 'p1' ? '#ef4444' : '#0e7490'} size="small" />
              </button>
            ))}
          </nav>
          {wide && (
            <>
              <div className="pd-section-title" style={{ marginTop: 16 }}>Temporal event log</div>
              <LogList log={g.log} />
            </>
          )}
        </aside>

        <section className="pd-list">
          <div className="pd-list-head">
            <span>{queues.find((q) => q.key === filter)?.label}</span>
            <span className="pd-kbd-hint">J/K to move · sorted by SLA ↺</span>
          </div>
          {visible.length === 0 ? (
            <div className="pd-empty">
              <div className="pd-empty-emoji">🌌</div>
              {g.phase === 'shift' ? 'Nothing here. The timeline is quietly healing. Enjoy it while it lasts.' : 'Clock in to start taking tickets.'}
            </div>
          ) : (
            visible.map((t) => <TicketRow key={t.id} t={t} now={now} selected={t.id === selectedId} onClick={() => select(t.id)} />)
          )}
        </section>

        {wide && (
          <section className="pd-detail-pane">
            {selected ? (
              <TicketDetail key={selected.id} t={selected} now={now} dispatch={dispatch} />
            ) : (
              <div className="pd-empty">
                <div className="pd-empty-emoji">🕰️</div>Pick a ticket. Any ticket. They all happened already.
              </div>
            )}
          </section>
        )}
      </main>

      {!wide && (
        <section className="pd-mobile-log">
          <div className="pd-section-title">Temporal event log</div>
          <LogList log={g.log} />
        </section>
      )}

      <footer className="pd-footer">Paradox Desk · Part of the Bonkers Lab · Calls may be recorded for quality purposes, and were.</footer>

      {!wide && (
        <Drawer
          open={drawerOpen && !!selected}
          onClose={() => setDrawerOpen(false)}
          placement="bottom"
          size="88vh"
          title={selected ? `${CATEGORY[selected.category].emoji} ${selected.id}` : ''}
          className="pd-drawer"
          destroyOnHidden
        >
          {selected && <TicketDetail key={selected.id} t={selected} now={now} dispatch={dispatch} />}
        </Drawer>
      )}

      <Modal open={g.phase === 'intro'} closable={false} mask={{ closable: false }} footer={null} centered className="pd-modal" width={520}>
        <div className="pd-intro">
          <div className="pd-intro-logo">⏳</div>
          <h1>Welcome to Paradox Desk</h1>
          <p>You are Agent #0, Tier 1 Temporal Support for Chronotours Unlimited. Your first shift was yesterday. Your performance review was last week. It went fine.</p>
          <ul>
            <li>Tickets arrive from every era. Each one frays the timeline while it waits.</li>
            <li>Fix them with canned fixes, a custom reply, or by escalating to your future self.</li>
            <li>SLA timers run backwards, which is standard in our industry.</li>
            <li>Keep the timeline stability above zero until 09:00. The clock starts at 17:00.</li>
          </ul>
          <Button type="primary" size="large" block icon={<FieldTimeOutlined />} onClick={restart}>
            Clock in (again)
          </Button>
        </div>
      </Modal>

      <Modal open={g.phase === 'summary'} closable={false} mask={{ closable: false }} footer={null} centered className="pd-modal" width={520}>
        <Summary g={g} onRestart={restart} />
      </Modal>
    </div>
  )
}

export default function App() {
  return (
    <AntApp>
      <Desk />
    </AntApp>
  )
}
