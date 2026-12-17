import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { App as AntApp, AutoComplete, Avatar, Badge, Button, Input, Layout, Menu, Modal, Tooltip } from 'antd'
import {
  AlertOutlined,
  ApartmentOutlined,
  AuditOutlined,
  BellOutlined,
  CalendarOutlined,
  DashboardOutlined,
  GoldOutlined,
  HomeOutlined,
  SearchOutlined,
  StarOutlined,
} from '@ant-design/icons'
import ComplaintsPage from './ComplaintsPage'
import HoardPage from './HoardPage'
import Inbox from './Inbox'
import LeavePage from './LeavePage'
import OrgChart from './OrgChart'
import Overview from './Overview'
import ReviewPage from './ReviewPage'
import { ME, START_BALANCES, type LeaveType } from './data'
import { rule, summarize, type Submission } from './rulings'
import type { PageKey, PortalProps, Req } from './types'
import { Stamp } from './ui'

const { Sider, Header, Content, Footer } = Layout

const POLICIES = [
  { key: 'p1', title: 'Policy 1.1: Hoarding in shared caves', text: 'Shared caves are for shared use. Anything shiny left unattended for more than one hour may be claimed by the nearest dragon, who will deny everything.' },
  { key: 'p2', title: 'Policy 4.2: Fire in the workplace', text: 'Fire may be breathed only in the designated Breathing Zones (floors -1 to -9, the car park, and the CEO\'s office if invited). The sprinklers are decorative.' },
  { key: 'p3', title: 'Policy 7.0: Eating colleagues', text: 'No. This includes interns, even newts. This includes "just a little bit". The answer is no.' },
  { key: 'p4', title: 'Policy 9-D: Eating knights', text: 'Permitted only with Form 9-D, two witnesses and a cooling-off period of one century. In practice, no one has ever finished the form.' },
  { key: 'p5', title: 'Policy 12.3: Dress code', text: 'Business scales. Gold jewellery is allowed but must not be worn in a way that implies it belongs to you if it does not.' },
  { key: 'p6', title: 'Policy 15.8: Riddles in meetings', text: 'Meetings longer than 30 minutes may contain at most one riddle. The answer must be given before the meeting ends. It is usually "time".' },
  { key: 'p7', title: 'Policy 20.1: Remote working', text: 'You may work from your own lair two days a week. Please keep your camera on so we can see the hoard, for security reasons.' },
  { key: 'p8', title: 'Policy 33.3: Heat and wellbeing', text: 'If the office goes above 600°C, please hydrate. Drink lava responsibly.' },
]

const PAGES: { key: PageKey; label: string; icon: ReactNode }[] = [
  { key: 'overview', label: 'Lair Overview', icon: <DashboardOutlined /> },
  { key: 'leave', label: 'Leave & Hibernation', icon: <CalendarOutlined /> },
  { key: 'hoard', label: 'Hoard Retirement', icon: <GoldOutlined /> },
  { key: 'review', label: 'Performance Review', icon: <StarOutlined /> },
  { key: 'complaints', label: 'Knight Complaints', icon: <AlertOutlined /> },
  { key: 'org', label: 'Org Chart', icon: <ApartmentOutlined /> },
  { key: 'inbox', label: "Council's Desk", icon: <AuditOutlined /> },
]

const EMBERS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${(i * 1.7) % 9}s`,
  dur: `${7 + ((i * 3) % 6)}s`,
  size: `${3 + (i % 4)}px`,
}))

let nextId = 1
const newId = () => `HR-${String(4000 + nextId++)}-${['A', 'B', 'C', 'D', 'E', 'F'][nextId % 6]}`

function Portal() {
  const { notification } = AntApp.useApp()
  const [page, setPage] = useState<PageKey>('overview')
  const [balances, setBalances] = useState<Record<LeaveType, number>>(START_BALANCES)
  const [requests, setRequests] = useState<Req[]>([])
  const [policy, setPolicy] = useState<(typeof POLICIES)[number] | null>(null)
  const [query, setQuery] = useState('')
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 991.98px)').matches === true)
  const [collapsed, setCollapsed] = useState(narrow)
  const balancesRef = useRef(balances)
  balancesRef.current = balances

  const pending = requests.some((r) => r.stage < 4)
  const unread = requests.filter((r) => r.ruling && !r.read).length
  const temp = 380 + requests.length * 23 + (pending ? 40 : 0)

  // The approval flow: every tick, each pending form moves one stage closer to a dragon.
  useEffect(() => {
    if (!pending) return
    const t = window.setInterval(() => {
      setRequests((prev) =>
        prev.map((r) => {
          if (r.stage < 3) return { ...r, stage: r.stage + 1 }
          if (r.stage === 3) return { ...r, stage: 4, ruling: rule(r.sub, balancesRef.current) }
          return r
        }),
      )
    }, 1300)
    return () => window.clearInterval(t)
  }, [pending])

  // When a ruling lands: tell the dragon, and take approved leave off the balance.
  useEffect(() => {
    const fresh = requests.filter((r) => r.ruling && !r.notified)
    if (fresh.length === 0) return
    for (const r of fresh) {
      const ruling = r.ruling!
      const days = ruling.deductDays
      if (r.sub.kind === 'leave' && days) {
        const type = r.sub.data.type
        setBalances((b) => ({ ...b, [type]: Math.max(0, b[type] - days) }))
      }
      notification.open({
        key: r.id,
        title: (
          <span className="dh-note-title">
            <Stamp text={ruling.stamp} verdict={ruling.verdict} /> {ruling.title}
          </span>
        ),
        description: <span className="dh-small">{r.summary}. Open the Council&apos;s Desk for the full ruling.</span>,
        placement: 'bottomRight',
        className: 'dh-note',
        duration: 5,
      })
    }
    setRequests((prev) => prev.map((r) => (fresh.some((f) => f.id === r.id) ? { ...r, notified: true } : r)))
  }, [requests, notification])

  const go = useCallback((p: PageKey) => {
    setPage(p)
    if (narrow) setCollapsed(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [narrow])

  // Opening the Council's Desk marks every ruling as read.
  useEffect(() => {
    if (page !== 'inbox') return
    if (requests.some((r) => r.ruling && !r.read)) setRequests((prev) => prev.map((r) => (r.ruling ? { ...r, read: true } : r)))
  }, [page, requests])

  const onSubmit = useCallback((sub: Submission) => {
    setRequests((prev) => [...prev, { id: newId(), sub, summary: summarize(sub), submittedAt: Date.now(), stage: 0 }])
  }, [])

  const props: PortalProps = { balances, requests, onSubmit, go }

  const searchOptions = useMemo(() => {
    const q = query.trim().toLowerCase()
    const hits = POLICIES.filter((p) => !q || p.title.toLowerCase().includes(q) || p.text.toLowerCase().includes(q))
    return hits.length
      ? hits.map((p) => ({ value: p.key, label: p.title }))
      : [{ value: '__none', label: `No policy on "${query}". That means it is allowed. (It is not.)` }]
  }, [query])

  const body = (() => {
    switch (page) {
      case 'overview': return <Overview {...props} />
      case 'leave': return <LeavePage {...props} />
      case 'hoard': return <HoardPage />
      case 'review': return <ReviewPage {...props} />
      case 'complaints': return <ComplaintsPage {...props} />
      case 'org': return <OrgChart />
      case 'inbox': return <Inbox {...props} />
    }
  })()

  return (
    <Layout className="dh-shell">
      <div className="dh-embers" aria-hidden="true">
        {EMBERS.map((e, i) => (
          <span key={i} style={{ left: e.left, animationDelay: e.delay, animationDuration: e.dur, width: e.size, height: e.size } as CSSProperties} />
        ))}
      </div>
      <Sider
        width={240}
        breakpoint="lg"
        collapsedWidth={0}
        collapsed={collapsed}
        onCollapse={setCollapsed}
        onBreakpoint={(b) => {
          setNarrow(b)
          setCollapsed(b)
        }}
        className="dh-sider"
        trigger={null}
      >
        <div className="dh-brand">
          <span className="dh-brand-mark">🐉</span>
          <div>
            <div className="dh-brand-name">LairNet</div>
            <div className="dh-brand-sub">Ember &amp; Talon Holdings</div>
          </div>
        </div>
        <Menu
          mode="inline"
          theme="dark"
          selectedKeys={[page]}
          onClick={(e) => go(e.key as PageKey)}
          items={PAGES.map((p) => ({
            key: p.key,
            icon: p.icon,
            label: p.key === 'inbox' && unread > 0 ? (<span>{p.label} <Badge count={unread} size="small" /></span>) : p.label,
          }))}
          className="dh-menu-nav"
        />
        <div className="dh-sider-foot">
          <a href="../../" className="dh-back">
            <HomeOutlined /> Bonkers Lab
          </a>
          <div className="dh-small">LairNet v2.0 · Fireproof build</div>
        </div>
      </Sider>
      {narrow && !collapsed && <div className="dh-scrim" onClick={() => setCollapsed(true)} />}
      <Layout className="dh-main">
        <Header className="dh-top">
          <Button className="dh-burger" type="text" onClick={() => setCollapsed((c) => !c)} aria-label="Toggle menu">
            <span />
            <span />
            <span />
          </Button>
          <a href="../../" className="dh-back dh-back-top">
            <HomeOutlined /> <span>Bonkers Lab</span>
          </a>
          <AutoComplete
            className="dh-search"
            options={searchOptions}
            value={query}
            onChange={setQuery}
            onSelect={(v: string) => {
              const p = POLICIES.find((x) => x.key === v)
              if (p) setPolicy(p)
              setQuery('')
            }}
            popupMatchSelectWidth={false}
          >
            <Input prefix={<SearchOutlined />} placeholder="Search policies (try: knights, fire, eating)" allowClear />
          </AutoComplete>
          <Tooltip title="Office temperature. Rises with paperwork.">
            <div className="dh-thermo" style={{ '--t': Math.min(1, (temp - 300) / 500) } as CSSProperties}>
              <span className="dh-thermo-bar" />
              <span className="dh-thermo-num">{temp}°C</span>
            </div>
          </Tooltip>
          <Badge count={unread} size="small" offset={[-2, 4]}>
            <Button type="text" className="dh-bell" icon={<BellOutlined />} aria-label="Rulings" onClick={() => go('inbox')} />
          </Badge>
          <Tooltip title={`${ME.name} · ${ME.title} · ${ME.id}`}>
            <Avatar className="dh-me">🐉</Avatar>
          </Tooltip>
        </Header>
        <Content className="dh-content">
          <div className="dh-page" key={page}>
            {body}
          </div>
        </Content>
        <Footer className="dh-footer">
          Dragon HR · Part of the Bonkers Lab · This portal is fire-resistant up to 1,200°C. Please do not test that.
        </Footer>
      </Layout>
      <Modal open={policy !== null} onCancel={() => setPolicy(null)} footer={null} title={policy?.title} destroyOnHidden className="dh-modal">
        <p>{policy?.text}</p>
        <div className="dh-small">Last updated: an age ago. Approved by Mildred Scalebright, who would like you to stop asking.</div>
      </Modal>
    </Layout>
  )
}

export default function App() {
  return (
    <AntApp>
      <Portal />
    </AntApp>
  )
}
