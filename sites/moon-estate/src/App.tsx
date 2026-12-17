import { useMemo, useState } from 'react'
import {
  Alert,
  App as AntApp,
  Badge,
  Button,
  Checkbox,
  Col,
  Drawer,
  Empty,
  Flex,
  Input,
  InputNumber,
  Modal,
  Row,
  Segmented,
  Select,
  Slider,
  Space,
  Statistic,
  Steps,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
} from 'antd'
import {
  CalendarOutlined,
  CalculatorOutlined,
  CheckOutlined,
  CompassOutlined,
  HomeOutlined,
  ReloadOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import House from './House'
import MoonMap from './MoonMap'
import FloorPlan from './FloorPlan'
import Comic from './Comic'
import {
  CHEESES,
  LISTINGS,
  OXYGEN_LABEL,
  PHASES,
  TRANSPORT,
  VIEW_LABEL,
  bookingRef,
  fmt,
  inCheese,
  mortgage,
  type EarthView,
  type Listing,
  type Oxygen,
} from './estate'

const { Title, Text, Paragraph } = Typography

type SortKey = 'price-asc' | 'price-desc' | 'depth' | 'size'

interface Filters {
  depth: [number, number]
  oxygen: Oxygen | 'any'
  views: EarthView[]
  maxPrice: number
  minBeds: number
  sort: SortKey
}

const DEFAULT_FILTERS: Filters = { depth: [0, 4000], oxygen: 'any', views: ['full', 'partial', 'none'], maxPrice: 13000, minBeds: 0, sort: 'price-asc' }

const TICKER = [
  'REGOLITH ▲ 0.2%', 'CHEDDAR RESERVE ▲ 1.4%', 'BRIE (WARM) ▼ 6.0%', 'OXYGEN ▼ STILL MOSTLY ABSENT', 'EARTH VIEWS ▲ 3.1%',
  'FAR SIDE PRIVACY INDEX 100/100', 'GOUDA FUTURES: WAXED', 'GRAVITY UNCHANGED AT 1.62 m/s²', 'CRATER DEPTH PREMIUM ▲ 0.8%',
]

const QUOTES = [
  { text: 'We bought the Tranquil Dome sight unseen. Then we saw it. Then we saw Earth from it. We cried, but very slowly, in low gravity.', who: 'A couple from a cul-de-sac on Earth' },
  { text: 'The agent was charming, efficient and a robot. I have recommended Moon Estate to everyone I can still contact.', who: 'Far Side resident, via a quarterly trebuchet' },
  { text: 'Paid off my mortgage in 14 years and 3 tonnes of Parmesan. My bank manager has never looked so full.', who: 'Recent homeowner, Crater Velvet' },
]

const depthLabel = (m: number) => (m === 0 ? 'on the rim' : `${fmt(m)} m down`)

function Specs({ listing }: { listing: Listing }) {
  return (
    <div className="specs">
      <span title="Bedrooms">{listing.bedrooms === 0 ? 'Studio' : `${listing.bedrooms} bed`}</span>
      <span title="Floor area">{listing.sqm} m²</span>
      <span title="Crater depth">{depthLabel(listing.depth)}</span>
      <span title="Oxygen">{listing.oxygen === 'included' ? 'O₂ incl.' : listing.oxygen === 'partial' ? 'O₂ weekends' : 'O₂ BYO'}</span>
      <span title="Earth view">{listing.earthView === 'full' ? '🌍 full' : listing.earthView === 'partial' ? '🌍 partial' : '🌑 no Earth'}</span>
    </div>
  )
}

function ListingCard({ listing, comparing, compareFull, onOpen, onCompare, onBook, highlighted }: {
  listing: Listing
  comparing: boolean
  compareFull: boolean
  highlighted: boolean
  onOpen: () => void
  onCompare: (on: boolean) => void
  onBook: () => void
}) {
  return (
    <article className={`listing${highlighted ? ' listing-highlight' : ''}`} id={`listing-${listing.id}`}>
      <button className="listing-art" onClick={onOpen} aria-label={`Open ${listing.name}`}>
        <House listing={listing} />
        {listing.status && <span className="listing-status">{listing.status}</span>}
        <span className="glint" />
      </button>
      <div className="listing-body">
        <div className="listing-area">{listing.area} · {listing.side === 'near' ? 'Near side' : 'Far side'}</div>
        <h3 className="listing-name" onClick={onOpen}>{listing.name}</h3>
        <div className="listing-price">{fmt(listing.price)} <small>wheels of cheese</small></div>
        <Specs listing={listing} />
        <Flex justify="space-between" align="center" gap={8} wrap style={{ marginTop: 14 }}>
          <Tooltip title={compareFull && !comparing ? 'You can compare three at a time. The Moon is big but the table is not.' : undefined}>
            <Checkbox checked={comparing} disabled={compareFull && !comparing} onChange={(e) => onCompare(e.target.checked)}>Compare</Checkbox>
          </Tooltip>
          <Space size={6}>
            <Button size="small" onClick={onOpen}>Details</Button>
            <Button size="small" type="primary" onClick={onBook}>Book viewing</Button>
          </Space>
        </Flex>
      </div>
    </article>
  )
}

function FilterPanel({ filters, setFilters, count }: { filters: Filters; setFilters: (f: Filters) => void; count: number }) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setFilters({ ...filters, [k]: v })
  return (
    <aside className="filters">
      <div className="eyebrow">Refine the collection</div>
      <div className="filter-row">
        <label>Crater depth <span>{depthLabel(filters.depth[0])} – {depthLabel(filters.depth[1])}</span></label>
        <Slider range min={0} max={4000} step={50} value={filters.depth} onChange={(v) => set('depth', v as [number, number])} tooltip={{ formatter: (v) => `${fmt(v ?? 0)} m` }} />
      </div>
      <div className="filter-row">
        <label>Oxygen</label>
        <Segmented block size="small" value={filters.oxygen} onChange={(v) => set('oxygen', v as Filters['oxygen'])}
          options={[{ label: 'Any', value: 'any' }, { label: 'Included', value: 'included' }, { label: 'Weekends', value: 'partial' }, { label: 'BYO', value: 'byo' }]} />
      </div>
      <div className="filter-row">
        <label>View of Earth</label>
        <Checkbox.Group value={filters.views} onChange={(v) => set('views', v as EarthView[])} className="view-checks"
          options={[{ label: 'Full Earth', value: 'full' }, { label: 'Partial (wobbly days)', value: 'partial' }, { label: 'None, thank you', value: 'none' }]} />
      </div>
      <div className="filter-row">
        <label>Budget <span>up to {fmt(filters.maxPrice)} wheels</span></label>
        <Slider min={1000} max={13000} step={100} value={filters.maxPrice} onChange={(v) => set('maxPrice', v)} />
      </div>
      <div className="filter-row">
        <label>Bedrooms</label>
        <Segmented block size="small" value={filters.minBeds} onChange={(v) => set('minBeds', v as number)}
          options={[{ label: 'Any', value: 0 }, { label: '1+', value: 1 }, { label: '2+', value: 2 }, { label: '3+', value: 3 }, { label: '5+', value: 5 }]} />
      </div>
      <div className="filter-row">
        <label>Sort</label>
        <Select value={filters.sort} onChange={(v) => set('sort', v)} style={{ width: '100%' }}
          options={[{ label: 'Price: modest first', value: 'price-asc' }, { label: 'Price: obscene first', value: 'price-desc' }, { label: 'Deepest first', value: 'depth' }, { label: 'Most floor first', value: 'size' }]} />
      </div>
      <Flex justify="space-between" align="center">
        <Text className="muted">{count} of {LISTINGS.length} residences</Text>
        <Button size="small" type="text" icon={<ReloadOutlined />} onClick={() => setFilters(DEFAULT_FILTERS)}>Reset</Button>
      </Flex>
    </aside>
  )
}

function DetailDrawer({ listing, onClose, onBook, onMortgage, comparing, onCompare, compareFull }: {
  listing: Listing | null
  onClose: () => void
  onBook: (l: Listing) => void
  onMortgage: (l: Listing) => void
  comparing: boolean
  compareFull: boolean
  onCompare: (on: boolean) => void
}) {
  return (
    <Drawer open={!!listing} onClose={onClose} size={620} title={listing?.name} className="detail-drawer" destroyOnHidden>
      {listing && (
        <>
          <div className="detail-art"><House listing={listing} height={240} /></div>
          <Flex justify="space-between" align="baseline" wrap gap={8} style={{ margin: '16px 0 4px' }}>
            <div className="listing-area">{listing.area} · built {listing.built}</div>
            <div className="listing-price">{fmt(listing.price)} <small>wheels</small></div>
          </Flex>
          <Specs listing={listing} />
          <Tabs
            style={{ marginTop: 12 }}
            items={[
              {
                key: 'overview', label: 'Overview', children: (
                  <>
                    <Paragraph className="serif-para">{listing.blurb}</Paragraph>
                    <ul className="features">{listing.features.map((f) => <li key={f}>{f}</li>)}</ul>
                    <div className="agent-note"><span>🤖</span> <div><b>Agent's note.</b> {listing.agentNote}</div></div>
                  </>
                ),
              },
              { key: 'plan', label: 'Floor plan', children: <div className="plan-wrap"><FloorPlan listing={listing} /></div> },
              {
                key: 'area', label: 'Neighbourhood', children: (
                  <dl className="hood">
                    {listing.neighbourhood.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                    <div><dt>Oxygen</dt><dd>{OXYGEN_LABEL[listing.oxygen]}</dd></div>
                    <div><dt>Earth</dt><dd>{VIEW_LABEL[listing.earthView]}</dd></div>
                  </dl>
                ),
              },
            ]}
          />
          <Flex gap={8} wrap style={{ marginTop: 18 }}>
            <Button type="primary" icon={<CalendarOutlined />} onClick={() => onBook(listing)}>Book a viewing</Button>
            <Button icon={<CalculatorOutlined />} onClick={() => onMortgage(listing)}>Cheese mortgage</Button>
            <Button icon={<SwapOutlined />} disabled={compareFull && !comparing} onClick={() => onCompare(!comparing)}>{comparing ? 'Remove from compare' : 'Compare'}</Button>
          </Flex>
        </>
      )}
    </Drawer>
  )
}

function CompareDrawer({ open, onClose, ids, onRemove }: { open: boolean; onClose: () => void; ids: string[]; onRemove: (id: string) => void }) {
  const picks = ids.map((id) => LISTINGS.find((l) => l.id === id)).filter((l): l is Listing => !!l)
  const earthScore = (l: Listing) => ({ full: 3, partial: 1.5, none: 0 })[l.earthView] * (l.oxygen === 'included' ? 1.2 : 1) * l.sqm / l.price
  const best = picks.length > 1 ? picks.reduce((a, b) => (earthScore(b) > earthScore(a) ? b : a)) : null
  const nums: { key: string; label: string; get: (l: Listing) => number; show: (l: Listing) => string; better: 'low' | 'high' }[] = [
    { key: 'price', label: 'Price', get: (l) => l.price, show: (l) => `${fmt(l.price)} wheels`, better: 'low' },
    { key: 'ppm', label: 'Wheels per m²', get: (l) => l.price / l.sqm, show: (l) => fmt(l.price / l.sqm, 1), better: 'low' },
    { key: 'size', label: 'Floor area', get: (l) => l.sqm, show: (l) => `${l.sqm} m²`, better: 'high' },
    { key: 'beds', label: 'Bedrooms', get: (l) => l.bedrooms, show: (l) => (l.bedrooms ? String(l.bedrooms) : 'Studio'), better: 'high' },
    { key: 'depth', label: 'Crater depth', get: (l) => l.depth, show: (l) => depthLabel(l.depth), better: 'low' },
    { key: 'built', label: 'Built', get: (l) => l.built, show: (l) => String(l.built), better: 'high' },
  ]
  const text: { key: string; label: string; show: (l: Listing) => string }[] = [
    { key: 'o2', label: 'Oxygen', show: (l) => OXYGEN_LABEL[l.oxygen] },
    { key: 'earth', label: 'Earth', show: (l) => VIEW_LABEL[l.earthView] },
    { key: 'area', label: 'Location', show: (l) => l.area },
  ]
  type Row = { key: string; label: string } & Record<string, { text: string; best: boolean }>
  const rows: Row[] = [
    ...nums.map((n) => {
      const values = picks.map(n.get)
      const target = n.better === 'low' ? Math.min(...values) : Math.max(...values)
      const row = { key: n.key, label: n.label } as Row
      picks.forEach((l) => { row[l.id] = { text: n.show(l), best: picks.length > 1 && n.get(l) === target } })
      return row
    }),
    ...text.map((t) => {
      const row = { key: t.key, label: t.label } as Row
      picks.forEach((l) => { row[l.id] = { text: t.show(l), best: false } })
      return row
    }),
  ]
  return (
    <Drawer open={open} onClose={onClose} placement="bottom" size="large" title="Compare residences" className="compare-drawer">
      {picks.length === 0 ? <Empty description="Nothing to compare. Tick Compare on up to three homes." /> : (
        <>
          <div className="compare-heads">
            {picks.map((l) => (
              <div key={l.id} className="compare-head">
                <House listing={l} height={110} />
                <div className="compare-name">{l.name}</div>
                <Button size="small" type="text" onClick={() => onRemove(l.id)}>Remove</Button>
              </div>
            ))}
          </div>
          <Table<Row>
            size="small"
            pagination={false}
            dataSource={rows}
            scroll={{ x: 520 }}
            columns={[
              { title: '', dataIndex: 'label', key: 'label', width: 140, fixed: 'left', render: (v: string) => <span className="eyebrow">{v}</span> },
              ...picks.map((l) => ({
                title: l.name,
                key: l.id,
                render: (_: unknown, r: Row) => <span className={r[l.id]?.best ? 'cell-best' : undefined}>{r[l.id]?.text}{r[l.id]?.best && <CheckOutlined style={{ marginLeft: 6 }} />}</span>,
              })),
            ]}
          />
          {best && (
            <Alert style={{ marginTop: 16 }} type="info" showIcon icon={<span>🤖</span>}
              title={`The concierge recommends ${best.name}`}
              description="It has the most Earth per wheel, adjusted for breathing. The concierge is a robot and does not breathe, but it has read about it." />
          )}
        </>
      )}
    </Drawer>
  )
}

function MortgageSection({ listingId, setListingId }: { listingId: string; setListingId: (id: string) => void }) {
  const listing = LISTINGS.find((l) => l.id === listingId) ?? LISTINGS[0]
  const [price, setPrice] = useState<number | null>(null)
  const [deposit, setDeposit] = useState(20)
  const [rate, setRate] = useState(4.5)
  const [years, setYears] = useState(25)
  const [cheeseId, setCheeseId] = useState('cheddar')
  const [income, setIncome] = useState<number | null>(40)
  const cheese = CHEESES.find((c) => c.id === cheeseId) ?? CHEESES[0]
  const p = price ?? listing.price
  const m = useMemo(() => mortgage(p, deposit, rate, years), [p, deposit, rate, years])
  const per = inCheese(m.payment, cheese)
  const tonnes = (m.total * 20) / 1000
  const ratio = income && income > 0 ? m.payment / income : Infinity
  const maxYear = Math.max(1, ...m.yearly.map((y) => y.principal + y.interest))
  const fridge = per < 1 ? 'a shelf' : per < 5 ? 'a fridge' : per < 30 ? 'a walk-in fridge' : per < 200 ? 'a refrigerated lorry' : 'a small glacier'

  return (
    <section className="section" id="mortgage">
      <div className="eyebrow">Finance</div>
      <Title level={2} className="section-title">The cheese mortgage</Title>
      <Paragraph className="lede">Lunar property is priced in standard 20 kg wheels of cheddar, the most stable currency in the vacuum. Repayments fall due every lunar month (about 29.5 days), lent by the First Lunar Creamery.</Paragraph>
      <Row gutter={[28, 28]}>
        <Col xs={24} lg={11}>
          <div className="calc-panel">
            <div className="filter-row">
              <label>Residence</label>
              <Select value={listing.id} style={{ width: '100%' }} onChange={(v) => { setListingId(v); setPrice(null) }}
                options={LISTINGS.map((l) => ({ label: `${l.name} · ${fmt(l.price)}`, value: l.id }))} />
            </div>
            <div className="filter-row">
              <label>Price <span>standard wheels</span></label>
              <InputNumber min={100} max={50000} step={100} value={p} onChange={(v) => setPrice(v)} style={{ width: '100%' }} suffix="wheels" />
            </div>
            <div className="filter-row">
              <label>Deposit <span>{deposit}% · {fmt((p * deposit) / 100)} wheels up front</span></label>
              <Slider min={5} max={60} value={deposit} onChange={setDeposit} />
            </div>
            <div className="filter-row">
              <label>Cheddar Base Rate + margin <span>{rate.toFixed(1)}% a year</span></label>
              <Slider min={0.5} max={12} step={0.1} value={rate} onChange={setRate} />
            </div>
            <div className="filter-row">
              <label>Term <span>{years} Earth years · {m.payments} lunar months</span></label>
              <Slider min={5} max={40} value={years} onChange={setYears} />
            </div>
            <div className="filter-row">
              <label>Pay in</label>
              <Segmented block value={cheeseId} onChange={(v) => setCheeseId(v as string)} options={CHEESES.map((c) => ({ label: c.name, value: c.id }))} />
              <Text className="muted small">{cheese.note}</Text>
            </div>
          </div>
        </Col>
        <Col xs={24} lg={13}>
          <div className="calc-result">
            <Statistic title={`Per lunar month, in ${cheese.name}`} value={per} precision={per < 10 ? 2 : 0} suffix={`wheel${per === 1 ? '' : 's'}`} styles={{ content: { fontFamily: 'var(--serif)', fontSize: 46, color: '#f9fafb' } }} />
            <div className="calc-stats">
              <div><span>Borrowed</span><b>{fmt(m.loan)} wheels</b></div>
              <div><span>Total repaid</span><b>{fmt(m.total)} wheels</b></div>
              <div><span>Interest</span><b>{fmt(m.interest)} wheels</b></div>
              <div><span>Total cheese</span><b>{fmt(tonnes, 1)} tonnes</b></div>
            </div>
            <div className="bars" aria-label="Repayments by year: principal and interest">
              {m.yearly.map((y) => (
                <Tooltip key={y.year} title={`Year ${y.year}: ${fmt(y.principal)} principal, ${fmt(y.interest)} interest`}>
                  <div className="bar">
                    <div className="bar-i" style={{ height: `${(y.interest / maxYear) * 100}%` }} />
                    <div className="bar-p" style={{ height: `${(y.principal / maxYear) * 100}%` }} />
                  </div>
                </Tooltip>
              ))}
            </div>
            <div className="bars-key"><span className="k-p" /> principal <span className="k-i" /> interest <span className="muted">· year 1 to {years}</span></div>
            <div className="filter-row" style={{ marginTop: 16 }}>
              <label>Your cheese income <span>standard wheels per lunar month</span></label>
              <InputNumber min={0} value={income} onChange={setIncome} style={{ width: '100%' }} suffix="wheels" />
            </div>
            {ratio <= 0.35 ? (
              <Alert type="success" showIcon title="Approved in principle" description={`Repayments take ${Math.round(ratio * 100)}% of your cheese. You will need ${fridge} for each payment.`} />
            ) : ratio <= 0.6 ? (
              <Alert type="warning" showIcon title="Approved, with a raised eyebrow" description={`That is ${Math.round(ratio * 100)}% of your cheese each month. The underwriter asks whether you have considered crackers.`} />
            ) : (
              <Alert type="error" showIcon title="Declined, politely, from orbit" description="Repayments exceed what a reasonable dairy can support. Try a bigger deposit, a longer term, or the Pied-à-Lune Studio." />
            )}
          </div>
        </Col>
      </Row>
    </section>
  )
}

function BookingModal({ listing, onClose }: { listing: Listing | null; onClose: () => void }) {
  const [step, setStep] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const [phase, setPhase] = useState('full')
  const [transport, setTransport] = useState('rocket')
  const [name, setName] = useState('')
  const [guests, setGuests] = useState(1)
  const [breath, setBreath] = useState(false)
  const [preapproved, setPreapproved] = useState(false)
  const target = LISTINGS.find((l) => l.id === (chosen ?? listing?.id)) ?? LISTINGS[0]
  const ph = PHASES.find((p) => p.id === phase) ?? PHASES[0]
  const tr = TRANSPORT.find((t) => t.id === transport) ?? TRANSPORT[0]
  const close = () => {
    onClose()
    setStep(0)
    setChosen(null)
  }
  const canNext = step !== 2 || name.trim().length > 0

  return (
    <Modal open={!!listing} onCancel={close} footer={null} width={760} destroyOnHidden centered className="booking-modal" title={step < 3 ? 'Book a private viewing' : null}>
      <Steps size="small" current={step} style={{ margin: '8px 0 22px' }}
        items={[{ title: 'Residence', content: 'and phase' }, { title: 'Travel' }, { title: 'You' }, { title: 'Confirmed' }]} />
      {step === 0 && (
        <div className="book-step">
          <label className="field-label">Residence</label>
          <Select value={target.id} onChange={setChosen} style={{ width: '100%' }} options={LISTINGS.map((l) => ({ label: l.name, value: l.id }))} />
          <label className="field-label">Viewing phase</label>
          <div className="phase-grid">
            {PHASES.map((p) => (
              <button key={p.id} className={`phase${p.id === phase ? ' phase-on' : ''}`} onClick={() => setPhase(p.id)}>
                <span className="phase-icon">{p.icon}</span>
                <span className="phase-name">{p.name}</span>
              </button>
            ))}
          </div>
          <Text className="muted">{ph.note}</Text>
        </div>
      )}
      {step === 1 && (
        <div className="book-step">
          {TRANSPORT.map((t) => (
            <button key={t.id} className={`transport${t.id === transport ? ' transport-on' : ''}`} onClick={() => setTransport(t.id)}>
              <div>
                <div className="transport-name">{t.name}</div>
                <div className="muted">{t.note}</div>
              </div>
              <div className="transport-meta">
                <div>{t.time}</div>
                <div className="muted">{t.cost} wheels return</div>
              </div>
            </button>
          ))}
        </div>
      )}
      {step === 2 && (
        <div className="book-step">
          <label className="field-label">Your name (for the airlock list)</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ada Moonbuyer" maxLength={40} />
          <label className="field-label">Party size</label>
          <InputNumber min={1} max={6} value={guests} onChange={(v) => setGuests(v ?? 1)} />
          <Text className="muted small" style={{ display: 'block' }}>The airlock fits six, or four with hats.</Text>
          <Space orientation="vertical" style={{ marginTop: 14 }}>
            <Checkbox checked={breath} onChange={(e) => setBreath(e.target.checked)}>I can hold my breath for a reasonable amount of time</Checkbox>
            <Checkbox checked={preapproved} onChange={(e) => setPreapproved(e.target.checked)}>I have spoken to a cheesemonger about financing</Checkbox>
          </Space>
          {!breath && <Alert style={{ marginTop: 12 }} type="info" showIcon title="Not to worry" description="Spacesuits are provided. Holding your breath is purely for dramatic effect." />}
        </div>
      )}
      {step === 3 && (
        <Comic name={name} listing={target} phase={ph} transport={tr} guests={guests} reference={bookingRef(name, target.id, phase)} />
      )}
      <Flex justify="space-between" style={{ marginTop: 22 }}>
        {step > 0 && step < 3 ? <Button onClick={() => setStep(step - 1)}>Back</Button> : <span />}
        {step < 2 && <Button type="primary" onClick={() => setStep(step + 1)}>Continue</Button>}
        {step === 2 && <Button type="primary" disabled={!canNext} onClick={() => setStep(3)}>Request viewing</Button>}
        {step === 3 && <Button type="primary" onClick={close}>Splendid</Button>}
      </Flex>
    </Modal>
  )
}

function Lab() {
  const { message } = AntApp.useApp()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [selected, setSelected] = useState<string | null>(null)
  const [detail, setDetail] = useState<Listing | null>(null)
  const [compare, setCompare] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [booking, setBooking] = useState<Listing | null>(null)
  const [mortgageId, setMortgageId] = useState(LISTINGS[0].id)

  const shown = useMemo(() => {
    const out = LISTINGS.filter((l) =>
      l.depth >= filters.depth[0] && l.depth <= filters.depth[1] &&
      (filters.oxygen === 'any' || l.oxygen === filters.oxygen) &&
      filters.views.includes(l.earthView) &&
      l.price <= filters.maxPrice &&
      l.bedrooms >= filters.minBeds)
    const sorters: Record<SortKey, (a: Listing, b: Listing) => number> = {
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      depth: (a, b) => b.depth - a.depth,
      size: (a, b) => b.sqm - a.sqm,
    }
    return out.sort(sorters[filters.sort])
  }, [filters])
  const visible = useMemo(() => new Set(shown.map((l) => l.id)), [shown])

  const toggleCompare = (id: string, on: boolean) => {
    setCompare((c) => (on ? (c.includes(id) || c.length >= 3 ? c : [...c, id]) : c.filter((x) => x !== id)))
    if (on) message.open({ content: 'Added to compare. Choose up to three.', icon: <SwapOutlined />, duration: 1.6 })
  }
  const pinSelect = (id: string) => {
    setSelected(id)
    document.getElementById(`listing-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  const toMortgage = (l: Listing) => {
    setMortgageId(l.id)
    setDetail(null)
    setTimeout(() => document.getElementById('mortgage')?.scrollIntoView({ behavior: 'smooth' }), 250)
  }

  return (
    <div className="estate">
      <header className="top">
        <a href="../../" className="lab-link"><HomeOutlined /> Bonkers Lab</a>
        <div className="brand">
          <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#e5e7eb" /><circle cx="27" cy="16" r="13" fill="#0b0d12" /></svg>
          <span>MOON ESTATE</span>
        </div>
        <nav>
          <a href="#collection">Collection</a>
          <a href="#mortgage">Finance</a>
          <a href="#praise">Praise</a>
        </nav>
      </header>
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">{[...TICKER, ...TICKER].map((t, i) => <span key={i}>{t}</span>)}</div>
      </div>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">Fine lunar property since 2031</div>
          <h1>Exclusive.<br />Remote.<br /><em>Airless.</em></h1>
          <p>Ten residences of unrepeatable distance, each a mere 384,400 km from the nearest inconvenience. No neighbours, no noise, no weather, and absolutely no one popping round.</p>
          <Space wrap>
            <Button type="primary" size="large" icon={<CompassOutlined />} href="#collection">View the collection</Button>
            <Button size="large" onClick={() => setBooking(LISTINGS[0])}>Book a viewing</Button>
          </Space>
          <div className="hero-stats">
            <div><b>10</b><span>residences</span></div>
            <div><b>0</b><span>neighbours</span></div>
            <div><b>1.62</b><span>m/s² gravity</span></div>
            <div><b>∞</b><span>parking</span></div>
          </div>
        </div>
        <div className="hero-moon" aria-hidden="true">
          <div className="moon-orb"><div className="moon-orb-shadow" /></div>
          <div className="orbit"><span>🛰️</span></div>
        </div>
      </section>

      <section className="section" id="collection">
        <div className="eyebrow">The collection</div>
        <Title level={2} className="section-title">Survey chart</Title>
        <Paragraph className="lede">Select a pin to visit the listing. Pins that do not meet your exacting standards fade, as is only right.</Paragraph>
        <Row gutter={[28, 28]}>
          <Col xs={24} lg={7}><FilterPanel filters={filters} setFilters={setFilters} count={shown.length} /></Col>
          <Col xs={24} lg={17}><MoonMap listings={LISTINGS} visible={visible} selected={selected} onSelect={pinSelect} /></Col>
        </Row>
        <div className="grid">
          {shown.length === 0 && (
            <div className="empty-wrap"><Empty description="No homes match. Try lowering your standards, gently, from orbit." /><Button onClick={() => setFilters(DEFAULT_FILTERS)}>Reset filters</Button></div>
          )}
          {shown.map((l) => (
            <ListingCard
              key={l.id}
              listing={l}
              highlighted={selected === l.id}
              comparing={compare.includes(l.id)}
              compareFull={compare.length >= 3}
              onOpen={() => { setSelected(l.id); setDetail(l) }}
              onCompare={(on) => toggleCompare(l.id, on)}
              onBook={() => setBooking(l)}
            />
          ))}
        </div>
      </section>

      <MortgageSection listingId={mortgageId} setListingId={setMortgageId} />

      <section className="section" id="praise">
        <div className="eyebrow">Praise</div>
        <Title level={2} className="section-title">From our residents</Title>
        <div className="quotes">
          {QUOTES.map((q) => (
            <figure key={q.who} className="quote">
              <blockquote>“{q.text}”</blockquote>
              <figcaption>{q.who}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <footer className="foot">
        <div className="brand small-brand"><span>MOON ESTATE</span></div>
        <div>Moon Estate · Part of the Bonkers Lab · All residences sold as seen, from about 384,400 km away</div>
        <div className="muted small">Cheese is not legal tender on Earth. Nor, strictly, on the Moon. Prices may go up as well as further up.</div>
      </footer>

      {compare.length > 0 && (
        <div className="compare-bar">
          <span className="eyebrow">Comparing</span>
          {compare.map((id) => <Tag key={id} closable onClose={() => toggleCompare(id, false)}>{LISTINGS.find((l) => l.id === id)?.name}</Tag>)}
          <Badge count={compare.length} color="#e5e7eb" style={{ color: '#0b0d12' }}>
            <Button type="primary" icon={<SwapOutlined />} onClick={() => setCompareOpen(true)}>Compare</Button>
          </Badge>
        </div>
      )}

      <DetailDrawer
        listing={detail}
        onClose={() => setDetail(null)}
        onBook={(l) => { setDetail(null); setBooking(l) }}
        onMortgage={toMortgage}
        comparing={!!detail && compare.includes(detail.id)}
        compareFull={compare.length >= 3}
        onCompare={(on) => detail && toggleCompare(detail.id, on)}
      />
      <CompareDrawer open={compareOpen} onClose={() => setCompareOpen(false)} ids={compare} onRemove={(id) => toggleCompare(id, false)} />
      <BookingModal listing={booking} onClose={() => setBooking(null)} />
    </div>
  )
}

export default function App() {
  return (
    <AntApp>
      <Lab />
    </AntApp>
  )
}
