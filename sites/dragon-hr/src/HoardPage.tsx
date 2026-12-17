import { useMemo, useState, type PointerEvent } from 'react'
import { Card, Col, InputNumber, Row, Segmented, Slider, Statistic, Switch, Tag } from 'antd'
import { GoldOutlined, SafetyOutlined } from '@ant-design/icons'
import { MILESTONES, STRATEGIES, formatGp, matchFor, niceMax, project, retirementVerdict, type PlanPoint, type Strategy } from './hoard'
import { PageTitle } from './ui'

type Scale = 'linear' | 'log'

const W = 760
const H = 340
const PAD = { l: 70, r: 18, t: 20, b: 40 }

function HoardChart({ points, scale }: { points: PlanPoint[]; scale: Scale }) {
  const [hover, setHover] = useState<number | null>(null)
  const years = points.length - 1
  const top = points.reduce((m, p) => Math.max(m, p.high), 1)
  const bottom = Math.max(1, points.reduce((m, p) => Math.min(m, p.low), Infinity))

  const yMaxLin = niceMax(top)
  const logMin = Math.floor(Math.log10(bottom))
  const logMax = Math.ceil(Math.log10(top))

  const x = (yr: number) => PAD.l + (yr / Math.max(1, years)) * (W - PAD.l - PAD.r)
  const y = (v: number) => {
    const span = H - PAD.t - PAD.b
    if (scale === 'log') {
      const t = (Math.log10(Math.max(v, 1)) - logMin) / Math.max(1, logMax - logMin)
      return H - PAD.b - t * span
    }
    return H - PAD.b - (v / yMaxLin) * span
  }

  const ticks =
    scale === 'log'
      ? Array.from({ length: logMax - logMin + 1 }, (_, i) => Math.pow(10, logMin + i))
      : Array.from({ length: 5 }, (_, i) => (yMaxLin / 4) * i)

  const step = years > 400 ? 100 : years > 150 ? 50 : years > 60 ? 20 : 10
  const xTicks = Array.from({ length: Math.floor(years / step) + 1 }, (_, i) => i * step)

  const line = (get: (p: PlanPoint) => number) => points.map((p, i) => `${i ? 'L' : 'M'}${x(p.year).toFixed(1)} ${y(get(p)).toFixed(1)}`).join(' ')
  const band =
    points.map((p, i) => `${i ? 'L' : 'M'}${x(p.year).toFixed(1)} ${y(p.high).toFixed(1)}`).join(' ') +
    ' ' +
    [...points].reverse().map((p) => `L${x(p.year).toFixed(1)} ${y(p.low).toFixed(1)}`).join(' ') +
    ' Z'
  const area = `${line((p) => p.expected)} L${x(years)} ${H - PAD.b} L${x(0)} ${H - PAD.b} Z`

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    const yr = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * years)
    setHover(Math.max(0, Math.min(years, yr)))
  }

  const hp = hover !== null ? points[hover] : null
  const tipLeft = hp ? x(hp.year) > W * 0.62 : false

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="dh-chart"
      role="img"
      aria-label={`Hoard projection over ${years} years, ending near ${formatGp(points[years].expected)}`}
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <defs>
        <linearGradient id="dh-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbbf24" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fbbf24" stopOpacity="0.02" />
        </linearGradient>
        <pattern id="dh-coins" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="3" fill="#fde68a" opacity="0.18" />
        </pattern>
      </defs>

      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="dh-grid" />
          <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="dh-svg-small">
            {formatGp(t)}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <text key={t} x={x(t)} y={H - PAD.b + 18} textAnchor="middle" className="dh-svg-small">
          {t === 0 ? 'now' : `+${t}y`}
        </text>
      ))}
      <text x={W - PAD.r} y={H - 6} textAnchor="end" className="dh-svg-small">
        years from now (dragon years, which are just years)
      </text>

      {MILESTONES.filter((m) => m.value < (scale === 'log' ? Math.pow(10, logMax) : yMaxLin) && m.value > (scale === 'log' ? Math.pow(10, logMin) : 0)).map((m) => (
        <g key={m.value}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(m.value)} y2={y(m.value)} className="dh-milestone" />
          <text x={PAD.l + 6} y={y(m.value) - 5} className="dh-svg-small dh-milestone-text">
            {m.label} · {formatGp(m.value)}
          </text>
        </g>
      ))}

      <path d={band} fill="url(#dh-coins)" stroke="none" />
      <path d={band} fill="rgba(251,146,60,0.12)" stroke="rgba(251,146,60,0.4)" strokeDasharray="4 4" />
      <path d={area} fill="url(#dh-gold)" />
      <path d={line((p) => p.contributed)} fill="none" stroke="#a8a29e" strokeWidth="1.5" strokeDasharray="6 4" />
      <path d={line((p) => p.expected)} fill="none" stroke="#fbbf24" strokeWidth="3" className="dh-chart-line" key={scale} />

      <g transform={`translate(${x(years)} ${y(points[years].expected)})`}>
        <circle r="7" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
        <text y="-14" textAnchor="end" className="dh-svg-label">
          retire here
        </text>
      </g>

      {hp && (
        <g className="dh-tip">
          <line x1={x(hp.year)} x2={x(hp.year)} y1={PAD.t} y2={H - PAD.b} stroke="#fca5a5" strokeDasharray="3 3" />
          <circle cx={x(hp.year)} cy={y(hp.expected)} r="5" fill="#fff7ed" stroke="#dc2626" strokeWidth="2" />
          <g transform={`translate(${x(hp.year) + (tipLeft ? -186 : 12)} ${PAD.t + 8})`}>
            <rect width="174" height="78" rx="8" fill="#1c0707" stroke="#dc2626" />
            <text x="10" y="20" className="dh-svg-label">Year +{hp.year}</text>
            <text x="10" y="38" className="dh-svg-small">Expected: {formatGp(hp.expected)}</text>
            <text x="10" y="54" className="dh-svg-small">Range: {formatGp(hp.low)} to {formatGp(hp.high)}</text>
            <text x="10" y="70" className="dh-svg-small">You put in: {formatGp(hp.contributed)}</text>
          </g>
        </g>
      )}
    </svg>
  )
}

export default function HoardPage() {
  const [current, setCurrent] = useState(48_000)
  const [plunder, setPlunder] = useState(2_400)
  const [years, setYears] = useState(120)
  const [strategy, setStrategy] = useState<Strategy>('gems')
  const [insured, setInsured] = useState(false)
  const [scale, setScale] = useState<Scale>('linear')

  const points = useMemo(() => project({ current, plunder, years, strategy, knightInsurance: insured }), [current, plunder, years, strategy, insured])
  const last = points[points.length - 1]
  const s = STRATEGIES.find((x) => x.key === strategy) ?? STRATEGIES[0]

  return (
    <div className="dh-stack">
      <PageTitle kicker="Benefits" title="Hoard Retirement Plan">
        Plan for the day you stop working and simply lie on your treasure full time. Ember &amp; Talon matches half your plunder, up to 1,000 gp a year. Gold pieces are
        not real money and cannot be spent outside the mountain.
      </PageTitle>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card className="dh-card" title="Your plan">
            <div className="dh-field">
              <label htmlFor="dh-current">Hoard today</label>
              <InputNumber id="dh-current" value={current} min={0} max={10_000_000} step={1000} onChange={(v) => setCurrent(Number(v ?? 0))} suffix="gp" style={{ width: '100%' }} />
            </div>
            <div className="dh-field">
              <label htmlFor="dh-plunder">Plunder added per year</label>
              <InputNumber id="dh-plunder" value={plunder} min={0} max={1_000_000} step={100} onChange={(v) => setPlunder(Number(v ?? 0))} suffix="gp" style={{ width: '100%' }} />
              <div className="dh-small">Employer match: +{formatGp(matchFor(plunder))} a year</div>
            </div>
            <div className="dh-field">
              <label>Years until retirement: {years}</label>
              <Slider min={10} max={500} step={5} value={years} onChange={setYears} marks={{ 10: '10', 250: '250', 500: '500' }} />
            </div>
            <div className="dh-field">
              <label>Strategy</label>
              <Segmented
                block
                orientation="vertical"
                value={strategy}
                onChange={(v) => setStrategy(v as Strategy)}
                options={STRATEGIES.map((x) => ({ value: x.key, label: x.label }))}
              />
              <div className="dh-small">{s.blurb}</div>
            </div>
            <div className="dh-field dh-switch-row">
              <Switch checked={insured} onChange={setInsured} />
              <span>
                <SafetyOutlined /> Knight insurance <span className="dh-small">(narrower range, a bit less growth)</span>
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card
            className="dh-card"
            title="Projected hoard"
            extra={<Segmented size="small" value={scale} onChange={(v) => setScale(v as Scale)} options={[{ value: 'linear', label: 'Linear' }, { value: 'log', label: 'Dragon scale (log)' }]} />}
          >
            <HoardChart points={points} scale={scale} />
            <div className="dh-legend">
              <span><i className="dh-sw gold" /> Expected hoard</span>
              <span><i className="dh-sw band" /> Likely range (1 in 10 either side)</span>
              <span><i className="dh-sw dash" /> What you put in</span>
            </div>
          </Card>
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={12} md={8}>
              <Card className="dh-card">
                <Statistic title="Expected at retirement" value={formatGp(last.expected)} prefix={<GoldOutlined />} styles={{ content: { color: '#fbbf24', fontSize: 22 } }} />
              </Card>
            </Col>
            <Col xs={12} md={8}>
              <Card className="dh-card">
                <Statistic title="Growth from the hoard itself" value={formatGp(Math.max(0, last.expected - last.contributed))} styles={{ content: { color: '#fdba74', fontSize: 22 } }} />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card className="dh-card dh-verdict">
                <Tag color="gold">Council&apos;s view</Tag>
                <div>{retirementVerdict(last.expected)}</div>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </div>
  )
}
