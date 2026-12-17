import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { TableColumnsType } from 'antd'
import {
  App as AntApp,
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Flex,
  FloatButton,
  Layout,
  Modal,
  Popconfirm,
  Progress,
  Result,
  Row,
  Segmented,
  Slider,
  Space,
  Statistic,
  Steps,
  Switch,
  Table,
  Tabs,
  Tag,
  Timeline,
  Tooltip,
  Typography,
} from 'antd'
import {
  AimOutlined,
  AlertOutlined,
  ApiOutlined,
  AuditOutlined,
  BugOutlined,
  ClockCircleOutlined,
  CloudOutlined,
  DeleteOutlined,
  ExperimentOutlined,
  FireOutlined,
  MessageOutlined,
  QuestionOutlined,
  RocketOutlined,
  StarOutlined,
  ThunderboltOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import UniverseCanvas, { type Tool } from './UniverseCanvas'
import { bigBang, createUniverse, dropBlackHole, fileComplaint, sendSign, smiteCiv, summary, W, H, type Civ, type EventType, type Laws } from './sim'

interface Law { key: keyof Laws; label: string; icon: ReactNode; min: number; max: number; step: number; hint: string }

const { Header, Content, Footer } = Layout
const { Text, Title, Paragraph } = Typography

const LAWS: Law[] = [
  { key: 'G', label: 'Gravitational constant', icon: <AimOutlined />, min: 0.2, max: 3, step: 0.1, hint: 'How clingy matter is.' },
  { key: 'darkEnergy', label: 'Dark energy', icon: <CloudOutlined />, min: 0, max: 12, step: 0.5, hint: 'Nobody knows what it is. You can still change it.' },
  { key: 'timeScale', label: 'Speed of time', icon: <ClockCircleOutlined />, min: 0.25, max: 3, step: 0.25, hint: 'Billable hours per frame.' },
  { key: 'drag', label: 'Cosmic friction', icon: <ApiOutlined />, min: 0, max: 8, step: 0.5, hint: 'Not a real thing. Approved anyway in 2019.' },
]

const DENIALS = [
  'The Gravity Committee is at an offsite.',
  'Legal says the change "voids the warranty on causality".',
  'The Void reviewed it and stared back.',
  'Needs a second approver. The only other approver is a black hole.',
  'Rejected for missing a cover sheet.',
  'Conflicts with a freeze on the laws of physics until Q3.',
]

const BANNERS = [
  'Reminder: the heat death of the universe is on the roadmap. Please plan PTO accordingly.',
  'Scheduled maintenance: the speed of light will be briefly unavailable on Sunday.',
  'New policy: all supernovae must now be filed 48 hours in advance.',
  'The Big Bang button is not a toy. It is, however, very fun.',
  'Dark energy usage is up 14% this quarter. Finance would like a word.',
]

const EVENT_STYLE: Record<EventType, { color: string; icon: ReactNode }> = {
  bigbang: { color: 'purple', icon: <RocketOutlined /> },
  supernova: { color: 'blue', icon: <ThunderboltOutlined /> },
  hole: { color: 'orange', icon: <AlertOutlined /> },
  merge: { color: 'magenta', icon: <ApiOutlined /> },
  civ: { color: 'green', icon: <TeamOutlined /> },
  extinct: { color: 'red', icon: <DeleteOutlined /> },
  ascend: { color: 'gold', icon: <StarOutlined /> },
  nebula: { color: 'cyan', icon: <CloudOutlined /> },
  smite: { color: 'red', icon: <FireOutlined /> },
  sign: { color: 'geekblue', icon: <MessageOutlined /> },
  star: { color: 'gold', icon: <StarOutlined /> },
  law: { color: 'lime', icon: <AuditOutlined /> },
  heat: { color: 'gray', icon: <BugOutlined /> },
}

interface ChangeRequestProps {
  open: boolean
  draft: Laws
  current: Laws
  onClose: () => void
  onApprove: (escalated: boolean) => void
  crNumber: number
}

function ChangeRequest({ open, draft, current, onClose, onApprove, crNumber }: ChangeRequestProps) {
  const [stage, setStage] = useState(0)
  const [verdict, setVerdict] = useState<'approved' | 'denied' | null>(null)
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (!open) return
    setStage(0)
    setVerdict(null)
    const timers = [1, 2, 3].map((s) => setTimeout(() => setStage(s), s * 900))
    timers.push(
      setTimeout(() => {
        if (Math.random() < 0.72) setVerdict('approved')
        else {
          setVerdict('denied')
          setReason(DENIALS[Math.floor(Math.random() * DENIALS.length)])
        }
        setStage(4)
      }, 3700),
    )
    return () => timers.forEach(clearTimeout)
  }, [open])

  const changes = LAWS.filter((l) => draft[l.key] !== current[l.key])

  return (
    <Modal
      open={open}
      title={`Change request CR-${crNumber}: amend the laws of physics`}
      onCancel={onClose}
      destroyOnHidden
      footer={
        verdict === 'approved'
          ? [<Button key="ok" type="primary" onClick={() => onApprove(false)}>Apply to universe</Button>]
          : verdict === 'denied'
            ? [
                <Button key="close" onClick={onClose}>Accept the decision</Button>,
                <Popconfirm key="esc" title="Escalate to the Void?" description="The Void always says yes. There may be side effects." onConfirm={() => onApprove(true)}>
                  <Button danger>Escalate to the Void</Button>
                </Popconfirm>,
              ]
            : [<Button key="wait" loading>Under review</Button>]
      }
    >
      <Descriptions size="small" column={1} bordered style={{ marginBottom: 16 }}>
        {changes.map((l) => (
          <Descriptions.Item key={l.key} label={l.label}>
            {current[l.key]}× <Text type="secondary">→</Text> <Text strong>{draft[l.key]}×</Text>
          </Descriptions.Item>
        ))}
      </Descriptions>
      <Steps
        size="small"
        orientation="vertical"
        current={Math.min(stage, 3)}
        status={verdict === 'denied' ? 'error' : stage >= 4 ? 'finish' : 'process'}
        items={[
          { title: 'Filed', content: 'Form 27-B/6 submitted in triplicate.' },
          { title: 'Gravity Committee', content: 'Reviewing whether this is "a lot".' },
          { title: 'Legal (The Void)', content: 'Checking for paradoxes.' },
          { title: 'Signed by Entropy', content: verdict === 'denied' ? reason : 'Entropy signs everything eventually.' },
        ]}
      />
      {verdict === 'approved' && <Alert type="success" showIcon title="Approved. Inhabitants will be notified (they will not)." />}
      {verdict === 'denied' && <Alert type="error" showIcon title="Denied" description={reason} />}
    </Modal>
  )
}

function Console() {
  const universe = useMemo(() => createUniverse(), [])
  const { message, notification } = AntApp.useApp()
  const [snap, setSnap] = useState(() => summary(universe))
  const [tool, setTool] = useState<Tool>('nebula')
  const [draft, setDraft] = useState<Laws>({ ...universe.laws })
  const [crOpen, setCrOpen] = useState(false)
  const [crNumber, setCrNumber] = useState(1041)
  const [banner, setBanner] = useState(0)
  const [aboutOpen, setAboutOpen] = useState(false)
  const seen = useRef(new Set<string>())

  useEffect(() => {
    const t = setInterval(() => setSnap(summary(universe)), 250)
    const b = setInterval(() => setBanner((x) => (x + 1) % BANNERS.length), 7000)
    return () => {
      clearInterval(t)
      clearInterval(b)
    }
  }, [universe])

  // surface new complaints and big events as notifications
  useEffect(() => {
    for (const c of snap.complaints) {
      if (c.fresh && !seen.current.has('c' + c.key)) {
        seen.current.add('c' + c.key)
        notification.warning({ title: 'New complaint from an inhabitant', description: c.text, placement: 'bottomRight', duration: 6 })
      }
    }
    for (const e of snap.events) {
      if ((e.type === 'hole' || e.type === 'ascend') && !seen.current.has(e.id)) {
        seen.current.add(e.id)
        if (snap.tick > 30) message.open({ type: e.type === 'ascend' ? 'success' : 'warning', content: e.text })
      }
    }
  }, [snap, message, notification])

  const dirty = LAWS.some((l) => draft[l.key] !== snap.laws[l.key])

  const applyLaws = (escalated: boolean) => {
    Object.assign(universe.laws, draft)
    universe.events.unshift({ id: 'law' + Date.now(), type: 'law', text: `CR-${crNumber} applied${escalated ? ' by the Void' : ''}. The laws of physics have been updated.`, at: universe.tick })
    if (escalated) {
      dropBlackHole(universe, Math.random() * W, Math.random() * H)
      notification.error({ title: 'The Void approved your change', description: 'It also left a black hole on your desk. Consider it a receipt.', placement: 'bottomRight' })
    } else {
      notification.success({ title: `CR-${crNumber} approved`, description: 'New laws of physics are live in production.', placement: 'bottomRight' })
    }
    setCrOpen(false)
    setCrNumber((n) => n + 1)
  }

  const civColumns: TableColumnsType<Civ> = [
    {
      title: 'Civilization',
      dataIndex: 'name',
      render: (name: string, c) => (
        <Space>
          <Avatar size="small" style={{ background: `hsl(${(c.key * 67) % 360},60%,45%)` }}>{name.split(' ')[1]?.[0]}</Avatar>
          <span>{name}</span>
        </Space>
      ),
    },
    { title: 'Home star', dataIndex: 'starId', render: (s: number) => <Text code>#{s}</Text>, responsive: ['md'] },
    { title: 'Population', dataIndex: 'pop', render: (p: number) => `${p}B`, responsive: ['lg'] },
    { title: 'Tech level', dataIndex: 'tech', width: 160, render: (t: number) => <Progress percent={Math.round(t)} size="small" strokeColor={{ from: '#7c4dff', to: '#00e5ff' }} /> },
    { title: 'Current mood', dataIndex: 'mood', render: (m: string, c) => <Tag color={c.moodColor}>{m}</Tag>, responsive: ['sm'] },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (s: Civ['status']) => <Badge status={s === 'Thriving' ? 'processing' : s === 'Ascended' ? 'success' : 'error'} text={s} />,
    },
    {
      title: 'Actions',
      render: (_, c) =>
        c.status === 'Thriving' ? (
          <Space size={4}>
            <Tooltip title="Send a sign from the heavens">
              <Button
                size="small"
                icon={<MessageOutlined />}
                onClick={() => {
                  const r = sendSign(universe, c.key)
                  if (r) message.info(`${r.name}: ${r.reply}`)
                }}
              />
            </Tooltip>
            <Tooltip title="Ask for feedback">
              <Button size="small" icon={<AuditOutlined />} onClick={() => fileComplaint(universe, c)} />
            </Tooltip>
            <Popconfirm title={`Discontinue ${c.name}?`} description="This cannot be undone. They had plans." okText="Discontinue" okButtonProps={{ danger: true }} onConfirm={() => smiteCiv(universe, c.key)}>
              <Button size="small" danger icon={<FireOutlined />} />
            </Popconfirm>
          </Space>
        ) : (
          <Text type="secondary">Archived</Text>
        ),
    },
  ]

  const health = snap.entropy >= 100 ? 'exception' : snap.entropy > 75 ? 'normal' : 'active'

  return (
    <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
      <Header style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', background: 'rgba(10,12,28,0.85)', backdropFilter: 'blur(8px)', position: 'sticky', top: 0, zIndex: 10, borderBottom: '1px solid #1f2340' }}>
        <a href="../../" title="Back to the Bonkers Lab" style={{ color: '#a5a9d6', whiteSpace: 'nowrap' }}>← Lab</a>
        <span style={{ fontSize: 26 }}>🌌</span>
        <Title level={4} style={{ margin: 0, whiteSpace: 'nowrap' }}>Pocket Universe Ops Console</Title>
        <Tag color="purple" className="hide-sm">Universe #0042</Tag>
        <Tag color="red" className="hide-sm">PROD</Tag>
        <div style={{ flex: 1 }} />
        <Space size="middle">
          <Tooltip title="Pause the flow of time">
            <Switch
              checkedChildren="Time on"
              unCheckedChildren="Time off"
              checked={!snap.paused}
              onChange={(on) => {
                universe.paused = !on
                setSnap(summary(universe))
              }}
            />
          </Tooltip>
          <Popconfirm
            title="Run a Big Bang?"
            description="Everything that exists will stop existing, then exist again."
            okText="Bang"
            okButtonProps={{ danger: true }}
            onConfirm={() => {
              bigBang(universe)
              setSnap(summary(universe))
              message.success('Big Bang complete. Universe restored from nothing.')
            }}
          >
            <Button type="primary" danger icon={<RocketOutlined />}>Big Bang</Button>
          </Popconfirm>
        </Space>
      </Header>

      <Alert banner type="info" showIcon title={BANNERS[banner]} style={{ background: 'rgba(40,30,90,0.5)', borderColor: '#2b2f55' }} />

      <Content style={{ padding: 20 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} xl={16}>
            <Card
              title={<Space><ExperimentOutlined />Live view</Space>}
              extra={
                <Segmented
                  size="small"
                  value={tool}
                  onChange={setTool}
                  options={[
                    { label: 'Seed nebula', value: 'nebula', icon: <CloudOutlined /> },
                    { label: 'Black hole', value: 'hole', icon: <AlertOutlined /> },
                    { label: 'Smite', value: 'smite', icon: <FireOutlined /> },
                  ]}
                />
              }
              styles={{ body: { padding: 10 } }}
            >
              <UniverseCanvas universe={universe} tool={tool} />
              <Flex justify="space-between" wrap gap={8} style={{ marginTop: 8 }}>
                <Text type="secondary">Click the universe to use the selected tool. Stars form from dust, grow, and go supernova.</Text>
                <Text type="secondary">{snap.dust} dust · {Math.round(snap.mass)} solar units</Text>
              </Flex>
            </Card>
          </Col>

          <Col xs={24} xl={8}>
            <Flex vertical gap={16}>
              <Card>
                <Row gutter={[12, 16]}>
                  <Col span={12}><Statistic title="Cosmic age" value={snap.ageGyr} precision={2} suffix="Gyr" /></Col>
                  <Col span={12}><Statistic title="Stars" value={snap.stars} prefix={<StarOutlined />} /></Col>
                  <Col span={12}><Statistic title="Black holes" value={snap.holes} styles={{ content: { color: '#ff9c40' } }} /></Col>
                  <Col span={12}><Statistic title="Civilizations" value={snap.thriving} prefix={<TeamOutlined />} styles={{ content: { color: '#52c41a' } }} /></Col>
                  <Col span={8}><Statistic title="Supernovae" value={snap.counters.supernovae} /></Col>
                  <Col span={8}><Statistic title="Ascended" value={snap.counters.ascended} /></Col>
                  <Col span={8}><Statistic title="Extinct" value={snap.counters.extinct} /></Col>
                </Row>
              </Card>
              <Card title="Entropy budget">
                <Flex align="center" gap={20}>
                  <Progress
                    type="dashboard"
                    percent={Math.floor(snap.entropy * 10) / 10}
                    status={health}
                    strokeColor={{ '0%': '#7c4dff', '60%': '#ff4d9d', '100%': '#ff6a00' }}
                    format={(p) => `${p}%`}
                  />
                  <div>
                    <Paragraph style={{ marginBottom: 6 }}>
                      {snap.entropy >= 100 ? 'Heat death reached. Service is degraded.' : 'Entropy only goes up. This is by design and also not up to you.'}
                    </Paragraph>
                    <Text type="secondary">SLA: 99.9% of the universe exists, most of the time.</Text>
                  </div>
                </Flex>
              </Card>
              <Card title="Incident log" styles={{ body: { maxHeight: 290, overflow: 'auto', paddingTop: 18 } }}>
                <Timeline
                  items={snap.events.map((e) => ({
                    key: e.id,
                    color: EVENT_STYLE[e.type].color,
                    icon: EVENT_STYLE[e.type].icon,
                    content: (
                      <div>
                        <Text>{e.text}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>T+{(e.at / 420).toFixed(2)} Gyr</Text>
                      </div>
                    ),
                  }))}
                />
              </Card>
            </Flex>
          </Col>

          <Col span={24}>
            <Card>
              <Tabs
                items={[
                  {
                    key: 'civs',
                    label: <Badge count={snap.thriving} size="small" offset={[10, -2]} color="#52c41a">Civilizations</Badge>,
                    children: snap.civs.length ? (
                      <Table rowKey="key" size="small" columns={civColumns} dataSource={snap.civs} pagination={{ pageSize: 8, hideOnSinglePage: true }} />
                    ) : (
                      <Empty description="No civilizations yet. Life tends to show up on calm, middle-aged stars. Give it a few billion years." />
                    ),
                  },
                  {
                    key: 'laws',
                    label: <Space>Laws of physics {dirty && <Badge status="warning" />}</Space>,
                    children: (
                      <Row gutter={[24, 8]}>
                        {LAWS.map((l) => (
                          <Col xs={24} md={12} key={l.key}>
                            <Flex justify="space-between">
                              <Space>{l.icon}<Text strong>{l.label}</Text></Space>
                              <Space>
                                <Text type="secondary">live {snap.laws[l.key]}×</Text>
                                {draft[l.key] !== snap.laws[l.key] && <Tag color="gold">draft {draft[l.key]}×</Tag>}
                              </Space>
                            </Flex>
                            <Slider min={l.min} max={l.max} step={l.step} value={draft[l.key]} onChange={(v) => setDraft((d) => ({ ...d, [l.key]: v }))} />
                            <Text type="secondary" style={{ fontSize: 12 }}>{l.hint}</Text>
                          </Col>
                        ))}
                        <Col span={24} style={{ marginTop: 12 }}>
                          <Space wrap>
                            <Button type="primary" icon={<AuditOutlined />} disabled={!dirty} onClick={() => setCrOpen(true)}>Submit change request</Button>
                            <Button disabled={!dirty} onClick={() => setDraft({ ...snap.laws })}>Discard draft</Button>
                            <Text type="secondary">Changes to physics need approval from three committees and entropy.</Text>
                          </Space>
                        </Col>
                      </Row>
                    ),
                  },
                  {
                    key: 'complaints',
                    label: <Badge count={snap.complaints.length} size="small" offset={[10, -2]}>Complaints</Badge>,
                    children: snap.complaints.length ? (
                      <Flex vertical gap={10}>
                        {snap.complaints.map((c) => (
                          <Card size="small" key={c.key}>
                            <Flex justify="space-between" align="center" gap={12} wrap>
                              <Space align="start">
                                <Avatar style={{ background: '#5b3cc4' }} icon={<MessageOutlined />} />
                                <div>
                                  <Text>{c.text}</Text>
                                  <br />
                                  <Text type="secondary" style={{ fontSize: 12 }}>Ticket #{8800 + c.key} · T+{(c.at / 420).toFixed(2)} Gyr</Text>
                                </div>
                              </Space>
                              <Space>
                                <Button
                                  size="small"
                                  onClick={() => {
                                    universe.complaints = universe.complaints.filter((x) => x.key !== c.key)
                                    message.success('Closed as Working As Intended.')
                                  }}
                                >
                                  Working as intended
                                </Button>
                                <Button
                                  size="small"
                                  onClick={() => {
                                    universe.complaints = universe.complaints.filter((x) => x.key !== c.key)
                                    message.info("Closed as Won't Fix. They'll get over it in a few million years.")
                                  }}
                                >
                                  Won't fix
                                </Button>
                              </Space>
                            </Flex>
                          </Card>
                        ))}
                      </Flex>
                    ) : (
                      <Result status="success" title="Inbox zero" subTitle="No inhabitant has complained yet. Suspicious." />
                    ),
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Content>
      <Footer style={{ textAlign: 'center', background: 'transparent', color: '#6b7099' }}>
        Pocket Universe Ops Console · Built with React and Ant Design · No real universes were harmed
      </Footer>

      <ChangeRequest open={crOpen} draft={draft} current={snap.laws} crNumber={crNumber} onClose={() => setCrOpen(false)} onApprove={applyLaws} />

      <Modal open={aboutOpen} onCancel={() => setAboutOpen(false)} footer={null} title="Welcome, Administrator">
        <Paragraph>You've been put in charge of a small universe. It runs on a real (very simplified) gravity simulation: dust clumps into stars, stars grow until they go supernova, and big ones collapse into black holes.</Paragraph>
        <Paragraph>Life appears on calm stars and develops over time. You can send signs, ask for feedback, or discontinue them. They will file complaints either way.</Paragraph>
        <Paragraph>To change the laws of physics, draft new values and file a change request. Approval is not guaranteed. The Void is always available for escalation.</Paragraph>
      </Modal>
      <FloatButton icon={<QuestionOutlined />} tooltip="What is this?" onClick={() => setAboutOpen(true)} />
    </Layout>
  )
}

export default function App() {
  return (
    <AntApp>
      <Console />
    </AntApp>
  )
}
