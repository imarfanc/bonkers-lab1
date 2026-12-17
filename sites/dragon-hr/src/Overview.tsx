import { Button, Card, Col, Row, Statistic, Tag, Timeline } from 'antd'
import { AlertOutlined, CalendarOutlined, FireFilled, GoldOutlined, StarOutlined } from '@ant-design/icons'
import { ANNOUNCEMENTS, ME } from './data'
import type { PortalProps } from './types'

const MENU = [
  ['Mon', 'Roast sheep, side of slightly less roast sheep'],
  ['Tue', 'Sheep Tuesday (now every day, see notice)'],
  ['Wed', 'Charcoal-grilled goat, served still smoking'],
  ['Thu', 'Knight-free salad (it is just armour polish)'],
  ['Fri', 'Chef surprise. Chef is a dragon. Surprise is fire.'],
]

export default function Overview({ balances, requests, go }: PortalProps) {
  const pending = requests.filter((r) => r.stage < 4).length
  const ruled = requests.filter((r) => r.ruling).length
  const hour = new Date().getHours()
  const greet = hour < 5 ? 'Good small hours' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="dh-stack">
      <section className="dh-hero">
        <div className="dh-hero-copy">
          <div className="dh-kicker">LairNet · Your lair at a glance</div>
          <h1>
            {greet}, {ME.name.split(' ')[0]}.
          </h1>
          <p>
            The cave is 3° warmer than yesterday. You have {pending} request{pending === 1 ? '' : 's'} with the Council and {ruled} ruling
            {ruled === 1 ? '' : 's'} on file. Please remember that the sprinklers are decorative.
          </p>
          <div className="dh-hero-actions">
            <Button type="primary" icon={<CalendarOutlined />} onClick={() => go('leave')}>
              Request hibernation
            </Button>
            <Button icon={<GoldOutlined />} onClick={() => go('hoard')}>
              Check my hoard
            </Button>
            <Button icon={<AlertOutlined />} onClick={() => go('complaints')}>
              Complain about a knight
            </Button>
          </div>
        </div>
        <svg className="dh-hero-dragon" viewBox="0 0 220 160" aria-hidden="true">
          <defs>
            <linearGradient id="dh-hero-body" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ef4444" />
              <stop offset="1" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>
          <g className="dh-hero-wing">
            <path d="M92 70 L40 12 L60 52 L18 34 L52 76 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="3" />
          </g>
          <path d="M60 120 Q40 90 80 74 Q120 60 150 78 Q176 92 170 120 Q150 140 110 138 Q74 138 60 120 Z" fill="url(#dh-hero-body)" stroke="#450a0a" strokeWidth="3" />
          <path d="M150 80 Q170 50 196 54 Q210 60 200 72 Q188 80 170 84 Z" fill="url(#dh-hero-body)" stroke="#450a0a" strokeWidth="3" />
          <circle cx="190" cy="62" r="3.5" fill="#fde047" />
          <path d="M186 50 l4 -10 l2 11 M196 52 l6 -8 l-1 10" fill="none" stroke="#450a0a" strokeWidth="3" strokeLinecap="round" />
          <path d="M62 118 Q30 132 12 112 Q24 128 8 140" fill="none" stroke="#7f1d1d" strokeWidth="6" strokeLinecap="round" />
          <rect x="96" y="96" width="44" height="30" rx="3" fill="#1f2937" stroke="#450a0a" strokeWidth="2" />
          <rect x="100" y="100" width="36" height="20" fill="#38bdf8" opacity="0.6" />
          <path d="M108 126 h20 l4 6 h-28 Z" fill="#374151" />
          <g className="dh-hero-flame">
            <path d="M204 66 q14 -6 10 4 q12 -2 6 8 q-8 6 -16 -2 Z" fill="#fb923c" />
          </g>
          <ellipse cx="110" cy="146" rx="70" ry="6" fill="#fbbf24" opacity="0.6" />
        </svg>
      </section>

      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card className="dh-card">
            <Statistic title="Hoard value" value={48_000} suffix="gp" prefix={<GoldOutlined />} styles={{ content: { color: '#fbbf24' } }} />
            <div className="dh-small">+2% since you hid the goblets</div>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="dh-card">
            <Statistic
              title="Hibernation left"
              value={Math.floor(balances.hibernation / 365)}
              suffix="yrs"
              prefix={<CalendarOutlined />}
              styles={{ content: { color: '#fca5a5' } }}
            />
            <div className="dh-small">Accrues one week per decade</div>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="dh-card">
            <Statistic title="Knights repelled (this age)" value={37} prefix={<StarOutlined />} styles={{ content: { color: '#fdba74' } }} />
            <div className="dh-small">Team target: 40. Go team.</div>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="dh-card dh-card-alarm">
            <Statistic title="Days since last fire incident" value={0} prefix={<FireFilled />} styles={{ content: { color: '#f87171' } }} />
            <div className="dh-small">Record: 0. We believe in you.</div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card className="dh-card" title="Announcements from the Council">
            <Timeline
              items={ANNOUNCEMENTS.map((a, i) => ({
                color: i === 0 ? 'red' : 'gray',
                icon: i === 0 ? <FireFilled style={{ color: '#ef4444' }} /> : undefined,
                content: (
                  <div className="dh-announce">
                    <Tag color={i === 0 ? 'volcano' : 'default'}>{a.when}</Tag>
                    <strong>{a.title}</strong>
                    <div className="dh-small">{a.body}</div>
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card className="dh-card dh-menu-card" title="Cave cafeteria · this week">
            <ul className="dh-menu">
              {MENU.map(([d, m]) => (
                <li key={d}>
                  <span>{d}</span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>
            <div className="dh-small">Allergens: wool, horn, bits of shield. Vegetarian option: the sheep&apos;s own lunch (grass).</div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
