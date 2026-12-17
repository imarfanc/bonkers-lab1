import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from 'react'
import { App as AntApp, Button, InputNumber, Modal, Popconfirm, Segmented, Tabs, Tag, Tooltip } from 'antd'
import { HomeOutlined, PauseCircleOutlined, ThunderboltOutlined, CaretUpFilled, CaretDownFilled } from '@ant-design/icons'
import Chart, { Sparkline, type TradeMark } from './Chart'
import { FEE, INSTRUMENTS, START_CASH, bidAsk, equity, fmt, orderBook, pct, type NewsKind } from './market'
import { BADGES, CRUMB_COOLDOWN, CRUMB_COST, initWorld, reducer, type OrderKind, type Side } from './world'

type Speed = 'pause' | 'pigeon' | 'hawk'
const SPEED_MS: Record<Speed, number> = { pause: 0, pigeon: 1000, hawk: 300 }

const KIND_COLOR: Record<NewsKind, string> = { GOSSIP: 'magenta', ANALYST: 'geekblue', RUMOUR: 'gold', OFFICIAL: 'cyan', WEATHER: 'purple' }

const QUIPS = [
  'Past performance is not indicative of future pigeons.',
  'Our pigeons are not FDIC insured. Our pigeons are not insured at all.',
  'Not financial advice. Barely even advice.',
  'Buy low, sell high, coo constantly.',
  'Remember: a bird in the hand is worth two in the order book.',
]

export default function App() {
  const { message } = AntApp.useApp()
  const [w, dispatch] = useReducer(reducer, undefined, initWorld)
  const [sym, setSym] = useState('COO')
  const [mode, setMode] = useState<'candles' | 'line'>('candles')
  const [speed, setSpeed] = useState<Speed>('pigeon')
  const [side, setSide] = useState<Side>('buy')
  const [kind, setKind] = useState<OrderKind>('market')
  const [qty, setQty] = useState<number>(10)
  const [limit, setLimit] = useState<number | null>(null)
  const [quip, setQuip] = useState(0)
  const [clock, setClock] = useState(() => new Date())
  const lastNotice = useRef(0)
  // The crawl swaps in fresh gossip only between laps, so each headline gets read.
  const [crawl, setCrawl] = useState(() => w.news.slice(0, 6))
  const crawlChars = crawl.reduce((n, x) => n + x.text.length + 12, 0)
  const crawlSecs = Math.round((window.innerWidth + crawlChars * 7.5) / 85)

  useEffect(() => {
    const ms = SPEED_MS[speed]
    if (!ms) return
    const id = window.setInterval(() => dispatch({ type: 'tick' }), ms)
    return () => window.clearInterval(id)
  }, [speed])

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date())
      setQuip((q) => (q + 1) % QUIPS.length)
    }, 6000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    for (const n of w.notices) {
      if (n.id <= lastNotice.current) continue
      lastNotice.current = n.id
      message.open({ type: n.kind, content: n.text, duration: n.kind === 'success' ? 4 : 2.6 })
    }
  }, [w.notices, message])

  const q = w.market.quotes[sym]
  const inst = INSTRUMENTS.find((i) => i.sym === sym) ?? INSTRUMENTS[0]
  const tick = w.market.tick
  const halted = q.haltedUntil > tick
  const { bid, ask } = bidAsk(q.price)
  const priceMap = useMemo(() => Object.fromEntries(Object.values(w.market.quotes).map((x) => [x.sym, x.price])), [w.market])
  const eq = equity(w.portfolio, priceMap)
  const pnl = eq - START_CASH
  // Fresh random sizes every tick: the book is alive and slightly nervous.
  const book = useMemo(() => orderBook(q.price, Math.random, 8), [q.price, tick])
  const maxTotal = Math.max(book.bids[book.bids.length - 1].total, book.asks[book.asks.length - 1].total)
  const marks: TradeMark[] = w.fills.filter((f) => f.sym === sym).map((f) => ({ tick: f.tick, side: f.side, price: f.price }))
  const sessionHigh = Math.max(...q.candles.map((c) => c.h))
  const sessionLow = Math.min(...q.candles.map((c) => c.l))
  const volume = q.candles.reduce((s, c) => s + c.v, 0)
  const chg = q.price / q.sessionOpen - 1
  const estPrice = kind === 'limit' && limit ? limit : side === 'buy' ? ask : bid
  const estCost = qty * estPrice + FEE
  const held = w.portfolio.positions[sym]?.qty ?? 0
  const maxBuy = Math.max(0, Math.floor((w.portfolio.cash - FEE) / ask))
  const crumbWait = Math.max(0, w.crumbReadyAt - tick)

  const submit = (s: Side = side) => dispatch({ type: 'trade', side: s, sym, qty, kind, limit: limit ?? 0 })

  // Terminal hotkeys: B buys, S sells, arrows walk the watchlist.
  const submitRef = useRef(submit)
  useEffect(() => {
    submitRef.current = submit
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'b') submitRef.current('buy')
      else if (k === 's') submitRef.current('sell')
      else if (k === 'arrowdown' || k === 'arrowup') {
        e.preventDefault()
        setSym((cur) => {
          const i = INSTRUMENTS.findIndex((x) => x.sym === cur)
          const n = (i + (k === 'arrowdown' ? 1 : -1) + INSTRUMENTS.length) % INSTRUMENTS.length
          return INSTRUMENTS[n].sym
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const tape = INSTRUMENTS.map((i) => {
    const x = w.market.quotes[i.sym]
    const c = x.price / x.sessionOpen - 1
    return (
      <span key={i.sym} className="tape-item">
        <b>{i.sym}</b> {fmt(x.price)} <span className={c >= 0 ? 'up' : 'down'}>{c >= 0 ? '▲' : '▼'} {pct(c)}</span>
      </span>
    )
  })

  return (
    <div className="pgx">
      <header className="pgx-top">
        <div className="brand">
          <a href="../../" className="lab-link"><HomeOutlined /> Bonkers Lab</a>
          <div className="logo">
            <span className="logo-bird" aria-hidden>🐦</span>
            <div>
              <div className="logo-name">PIGEON EXCHANGE <span className="logo-tag">PGX</span></div>
              <div className="logo-sub">Futures trading for city pigeons · est. by a bench</div>
            </div>
          </div>
        </div>
        <div className="top-stats">
          <div className="stat"><label>Equity</label><b>🌻{fmt(eq, 2)}</b></div>
          <div className="stat"><label>Session P&amp;L</label><b className={pnl >= 0 ? 'up' : 'down'}>{pnl >= 0 ? '+' : ''}{fmt(pnl, 2)}</b></div>
          <div className="stat"><label>Cash</label><b>🌻{fmt(w.portfolio.cash, 2)}</b></div>
          <div className="stat hide-sm"><label>Park time</label><b>{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</b></div>
        </div>
        <div className="top-controls">
          <span className={`status ${speed === 'pause' ? 'closed' : ''}`}>
            <i /> {speed === 'pause' ? 'PAUSED · pigeons napping' : 'OPEN · pigeons awake'}
          </span>
          <Segmented<Speed>
            size="small"
            value={speed}
            onChange={setSpeed}
            options={[
              { value: 'pause', label: <Tooltip title="Pause the market"><PauseCircleOutlined /></Tooltip> },
              { value: 'pigeon', label: <Tooltip title="Normal pigeon speed: 1 tick a second">1×</Tooltip> },
              { value: 'hawk', label: <Tooltip title="Hawk speed: ticks 3× as fast"><ThunderboltOutlined /></Tooltip> },
            ]}
          />
          <Popconfirm title="Declare bird-ruptcy?" description="Wipes your positions and gives you 10,000 new imaginary seeds." okText="Declare it" cancelText="Keep suffering" onConfirm={() => dispatch({ type: 'reset' })}>
            <Button size="small" danger>Bird-ruptcy</Button>
          </Popconfirm>
        </div>
      </header>

      <div className="disclaimer" role="note">
        <b>⚠ IMAGINARY MONEY ONLY.</b> Every seed on this exchange is pretend. No real money, currency or birds change hands. <span className="quip">{QUIPS[quip]}</span>
      </div>

      <div className="tape" aria-label="Price tape"><div className="tape-run">{tape}{tape}</div></div>

      <main className="grid">
        <section className="panel watch">
          <h2><kbd>F1</kbd> WATCHLIST <small>↑↓ to move</small></h2>
          <ul>
            {INSTRUMENTS.map((i) => {
              const x = w.market.quotes[i.sym]
              const c = x.price / x.sessionOpen - 1
              const h = x.haltedUntil > tick
              return (
                <li key={i.sym}>
                  <button className={`watch-row ${i.sym === sym ? 'sel' : ''} ${x.dir > 0 ? `flash-up-${tick % 2}` : x.dir < 0 ? `flash-down-${tick % 2}` : ''}`} onClick={() => setSym(i.sym)}>
                    <span className="w-emoji">{i.emoji}</span>
                    <span className="w-sym">{i.sym}{h && <em className="halt-pill">HALT</em>}<small>{i.name}</small></span>
                    <Sparkline data={x.spark.slice(-40)} w={64} h={24} />
                    <span className="w-px">{fmt(x.price)}<small className={c >= 0 ? 'up' : 'down'}>{pct(c)}</small></span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="manip">
            <Tooltip title="Spends seeds to scatter breadcrumbs near the exchange. Strictly illegal. Strangely effective.">
              <Button block disabled={crumbWait > 0} onClick={() => dispatch({ type: 'crumbs' })}>
                🍞 {crumbWait > 0 ? `Brushing crumbs off hands… ${crumbWait}` : `Throw breadcrumbs (🌻${CRUMB_COST})`}
              </Button>
            </Tooltip>
            <small>Market manipulation. Cooldown {CRUMB_COOLDOWN} ticks. The Commission is watching.</small>
          </div>
        </section>

        <section className="panel chart">
          <div className="inst-head">
            <div className="inst-title">
              <span className="inst-emoji">{inst.emoji}</span>
              <div>
                <h1>{inst.sym} <span>{inst.name}</span>{halted && <Tag color="orange">HALTED {q.haltedUntil - tick}</Tag>}</h1>
                <p>{inst.blurb}</p>
              </div>
            </div>
            <div className="inst-px">
              <b className={q.dir > 0 ? 'up' : q.dir < 0 ? 'down' : ''}>{fmt(q.price)}{q.dir > 0 ? <CaretUpFilled /> : q.dir < 0 ? <CaretDownFilled /> : null}</b>
              <span className={chg >= 0 ? 'up' : 'down'}>{pct(chg)} session</span>
            </div>
          </div>
          <div className="inst-meta">
            <span>HI <b>{fmt(sessionHigh)}</b></span><span>LO <b>{fmt(sessionLow)}</b></span><span>VOL <b>{volume.toLocaleString()}</b> {inst.unit}</span>
            <span>BID <b className="up">{fmt(bid)}</b></span><span>ASK <b className="down">{fmt(ask)}</b></span>
            <Segmented size="small" value={mode} onChange={(v) => setMode(v as 'candles' | 'line')} options={[{ value: 'candles', label: 'Candles' }, { value: 'line', label: 'Line' }]} />
          </div>
          <Chart candles={q.candles} mode={mode} marks={marks} sessionOpen={q.sessionOpen} halted={halted} sym={sym} />
        </section>

        <section className="panel side">
          <h2><kbd>F3</kbd> ORDER BOOK · {sym}</h2>
          <div className="book">
            <div className="book-head"><span>Price</span><span>Size</span><span>Total</span></div>
            {[...book.asks].reverse().map((l) => (
              <div key={`a${l.price}`} className="book-row ask" style={{ '--depth': `${(l.total / maxTotal) * 100}%` } as CSSProperties} onClick={() => { setKind('limit'); setLimit(l.price); setSide('buy') }}>
                <span>{fmt(l.price)}</span><span>{l.size}</span><span>{l.total}</span>
              </div>
            ))}
            <div className="book-mid">
              <b className={q.dir >= 0 ? 'up' : 'down'}>{fmt(q.price)}</b>
              <span>spread {fmt(ask - bid)}</span>
            </div>
            {book.bids.map((l) => (
              <div key={`b${l.price}`} className="book-row bid" style={{ '--depth': `${(l.total / maxTotal) * 100}%` } as CSSProperties} onClick={() => { setKind('limit'); setLimit(l.price); setSide('sell') }}>
                <span>{fmt(l.price)}</span><span>{l.size}</span><span>{l.total}</span>
              </div>
            ))}
            <p className="hint">Click a level to set a limit price. Sizes are in {inst.unit}. Some of the bidders are just one pigeon in a coat.</p>
          </div>

          <h2><kbd>F4</kbd> TRADE TICKET</h2>
          <div className={`ticket ${side}`}>
            <Segmented block value={side} onChange={(v) => setSide(v as Side)} options={[{ value: 'buy', label: 'BUY' }, { value: 'sell', label: 'SELL' }]} className="side-toggle" />
            <Segmented block size="small" value={kind} onChange={(v) => setKind(v as OrderKind)} options={[{ value: 'market', label: 'Market' }, { value: 'limit', label: 'Limit' }]} />
            <label>Quantity ({inst.unit})</label>
            <InputNumber min={1} precision={0} value={qty} onChange={(v) => setQty(Math.max(1, Math.floor(v ?? 1)))} style={{ width: '100%' }} />
            <div className="qty-chips">
              {[1, 10, 100].map((n) => <button key={n} onClick={() => setQty(n)}>{n}</button>)}
              <button onClick={() => setQty(Math.max(1, side === 'buy' ? maxBuy : held))}>MAX</button>
            </div>
            {kind === 'limit' && (
              <>
                <label>Limit price (🌻 per {inst.unit.replace(/s$/, '')})</label>
                <InputNumber min={0.0001} step={0.01} value={limit ?? undefined} placeholder={fmt(q.price)} onChange={(v) => setLimit(v ?? null)} style={{ width: '100%' }} />
              </>
            )}
            <div className="est">
              <span>{side === 'buy' ? 'Est. cost' : 'Est. proceeds'}</span>
              <b>🌻{fmt(side === 'buy' ? estCost : qty * estPrice - FEE, 2)}</b>
            </div>
            <div className="est small"><span>You hold</span><b>{held} {inst.unit}</b></div>
            <div className="est small"><span>Pigeon tax</span><b>🌻{FEE} per trade</b></div>
            <Button block size="large" className="go" disabled={halted} onClick={() => submit()}>
              {halted ? 'HALTED' : `${side === 'buy' ? 'BUY' : 'SELL'} ${qty} ${sym}`}
            </Button>
            <small className="hint">Hotkeys: <kbd>B</kbd> buy · <kbd>S</kbd> sell. All seeds imaginary.</small>
          </div>
        </section>

        <section className="panel news">
          <h2><kbd>F2</kbd> PARK GOSSIP WIRE</h2>
          <ol>
            {w.news.map((n) => (
              <li key={n.id} className={n.id === w.news[0].id ? 'fresh' : ''}>
                <div className="news-meta">
                  <Tag color={KIND_COLOR[n.kind]}>{n.kind}</Tag>
                  <button className="news-sym" onClick={() => setSym(n.sym)}>{n.sym}</button>
                  {n.impact !== 0 && <span className={n.impact > 0 ? 'up' : 'down'}>{n.impact > 0 ? '▲' : '▼'}</span>}
                  <time>T+{n.tick}</time>
                </div>
                <p>{n.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel book-keeping">
          <div className="equity-row">
            <div>
              <h2><kbd>F5</kbd> PORTFOLIO</h2>
              <p className="muted">Equity over time. Realized 🌻{fmt(w.portfolio.realized, 2)} · fees paid 🌻{fmt(w.portfolio.fees, 0)}</p>
            </div>
            <Sparkline data={w.equityHist} w={180} h={40} />
          </div>
          <Tabs
            size="small"
            items={[
              {
                key: 'pos',
                label: `Positions (${Object.keys(w.portfolio.positions).length})`,
                children: Object.keys(w.portfolio.positions).length === 0 ? (
                  <p className="empty">No positions. You are currently pigeon-neutral. Press <kbd>B</kbd> to fix that.</p>
                ) : (
                  <table className="tbl">
                    <thead><tr><th>Sym</th><th>Qty</th><th>Avg</th><th>Last</th><th>Value</th><th>Unrl P&amp;L</th></tr></thead>
                    <tbody>
                      {Object.entries(w.portfolio.positions).map(([s, p]) => {
                        const last = priceMap[s]
                        const u = (last - p.avg) * p.qty
                        return (
                          <tr key={s} onClick={() => setSym(s)}>
                            <td><b>{s}</b></td><td>{p.qty}</td><td>{fmt(p.avg)}</td><td>{fmt(last)}</td><td>{fmt(last * p.qty, 2)}</td>
                            <td className={u >= 0 ? 'up' : 'down'}>{u >= 0 ? '+' : ''}{fmt(u, 2)}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                ),
              },
              {
                key: 'ord',
                label: `Open orders (${w.orders.length})`,
                children: w.orders.length === 0 ? (
                  <p className="empty">No open orders. No pigeon is waiting for you. Pigeons rarely wait.</p>
                ) : (
                  <table className="tbl">
                    <thead><tr><th>#</th><th>Side</th><th>Sym</th><th>Qty</th><th>Limit</th><th /></tr></thead>
                    <tbody>
                      {w.orders.map((o) => (
                        <tr key={o.id}>
                          <td>{o.id}</td><td className={o.side === 'buy' ? 'up' : 'down'}>{o.side.toUpperCase()}</td><td>{o.sym}</td><td>{o.qty}</td><td>{fmt(o.limit)}</td>
                          <td><Button size="small" type="text" onClick={() => dispatch({ type: 'cancel', id: o.id })}>Cancel</Button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ),
              },
              {
                key: 'fills',
                label: `Fills (${w.fills.length})`,
                children: w.fills.length === 0 ? (
                  <p className="empty">Nothing filled yet, except the pigeons, with bread.</p>
                ) : (
                  <table className="tbl">
                    <thead><tr><th>Time</th><th>Side</th><th>Sym</th><th>Qty</th><th>Price</th><th>Type</th></tr></thead>
                    <tbody>
                      {w.fills.map((f) => (
                        <tr key={f.id}>
                          <td>T+{f.tick}</td><td className={f.side === 'buy' ? 'up' : 'down'}>{f.side.toUpperCase()}</td><td>{f.sym}</td><td>{f.qty}</td><td>{fmt(f.price)}</td><td>{f.how}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ),
              },
              {
                key: 'badges',
                label: `Badges (${BADGES.filter((b) => w.badges.includes(b.id)).length}/${BADGES.length})`,
                children: (
                  <div className="badges">
                    {BADGES.map((b) => {
                      const got = w.badges.includes(b.id)
                      return (
                        <div key={b.id} className={`badge ${got ? 'got' : ''}`}>
                          <span>{got ? b.emoji : '🔒'}</span>
                          <div><b>{got ? b.name : '???'}</b><small>{got ? b.desc : 'Keep trading imaginary birds.'}</small></div>
                        </div>
                      )
                    })}
                  </div>
                ),
              },
            ]}
          />
        </section>
      </main>

      <div className="crawl" aria-label="News crawl">
        <span className="crawl-label">BREAKING · COO-S</span>
        <div className="crawl-track">
          <div
            className="crawl-run"
            style={{ animationDuration: `${crawlSecs}s` }}
            onAnimationIteration={() => setCrawl(w.news.slice(0, 6))}
          >
            {crawl.map((n) => <span key={n.id}>◆ <b>{n.sym}</b> {n.text}</span>)}
          </div>
        </div>
      </div>

      <footer className="pgx-foot">
        Pigeon Exchange · Part of the Bonkers Lab · Regulated by the Seed Exchange Commission, which is three pigeons standing on each other’s shoulders
      </footer>

      <Modal
        open={w.pigeonVisit}
        title="🐦 A pigeon has landed on your keyboard"
        onCancel={() => dispatch({ type: 'dismissPigeon' })}
        footer={<Button type="primary" onClick={() => dispatch({ type: 'dismissPigeon' })}>Gently shoo the pigeon</Button>}
        destroyOnHidden
        centered
      >
        <p>Your equity has dropped below 🌻4,000. The pigeon looks at your positions. The pigeon looks at you.</p>
        <p>It pecks the <kbd>S</kbd> key twice, which is either advice or a cry for help.</p>
        <p className="muted">Reminder: these seeds are imaginary. You can declare bird-ruptcy at any time and start fresh.</p>
      </Modal>
    </div>
  )
}
