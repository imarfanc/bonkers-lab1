import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  App as AntApp,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Col,
  ColorPicker,
  Drawer,
  Empty,
  Flex,
  Form,
  Input,
  Layout,
  Modal,
  Progress,
  Row,
  Segmented,
  Select,
  Slider,
  Space,
  Statistic,
  Tag,
  Tooltip,
  Typography,
} from 'antd'
import { CloseOutlined, HeartFilled, HomeOutlined, MessageOutlined, SendOutlined, StarFilled, UserOutlined } from '@ant-design/icons'
import Sock from './Sock'
import {
  LENGTHS,
  LOOKING_FOR,
  PATTERNS,
  dryerHeadline,
  opener,
  pairPotential,
  randomSock,
  sockReply,
  type ChatMessage,
  type SockLook,
  type SockProfile,
} from './socks'

const { Header, Content, Footer } = Layout
const { Title, Text, Paragraph } = Typography

interface Me extends SockLook {
  name: string
  bio: string
  lookingFor: string[]
}

interface Match {
  sock: SockProfile
  messages: ChatMessage[]
  unread: number
  potential: number
}

type Verdict = 'pass' | 'like' | 'super'

const deck = (n: number) => Array.from({ length: n }, randomSock)

function Swiper({ sock, me, onVerdict }: { sock: SockProfile; me: Me; onVerdict: (v: Verdict) => void }) {
  const [dx, setDx] = useState(0)
  const [leaving, setLeaving] = useState<Verdict | null>(null)
  const start = useRef<number | null>(null)
  const potential = pairPotential(me, sock)

  const decide = useCallback(
    (v: Verdict) => {
      if (leaving) return
      setLeaving(v)
      setTimeout(() => onVerdict(v), 320)
    },
    [leaving, onVerdict],
  )

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,textarea,[contenteditable]')) return
      if (e.key === 'ArrowLeft') decide('pass')
      if (e.key === 'ArrowRight') decide('like')
      if (e.key === 'ArrowUp') decide('super')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [decide])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    start.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (start.current !== null) setDx(e.clientX - start.current)
  }
  const up = () => {
    if (dx > 110) decide('like')
    else if (dx < -110) decide('pass')
    start.current = null
    setDx(0)
  }

  const out = leaving === 'like' ? 700 : leaving === 'pass' ? -700 : 0
  const outY = leaving === 'super' ? -700 : 0
  const x = leaving ? out : dx
  const stamp = dx > 40 ? 'PAIR' : dx < -40 ? 'NOPE' : null

  return (
    <div>
      <div
        className="swipe-card"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        style={{
          transform: `translate(${x}px, ${outY}px) rotate(${x / 18}deg)`,
          transition: start.current !== null ? 'none' : 'transform 0.32s ease',
          opacity: leaving ? 0 : 1,
        }}
      >
        <Card styles={{ body: { padding: 0 } }} style={{ overflow: 'hidden', userSelect: 'none' }}>
          <div className="sock-stage">
            {stamp && <div className={`stamp stamp-${stamp.toLowerCase()}`}>{stamp}</div>}
            <Sock look={sock} size={210} />
          </div>
          <div style={{ padding: '16px 20px 20px' }}>
            <Flex justify="space-between" align="baseline" wrap gap={8}>
              <Title level={3} style={{ margin: 0 }}>{sock.name}</Title>
              <Text type="secondary">{sock.washes} washes old</Text>
            </Flex>
            <Space size={4} wrap style={{ margin: '8px 0' }}>
              <Tag color="magenta">{sock.length}</Tag>
              <Tag color="purple">{sock.pattern}</Tag>
              <Tag color={sock.holes ? 'orange' : 'green'}>{sock.holes ? `${sock.holes} hole${sock.holes > 1 ? 's' : ''}` : 'no holes'}</Tag>
              <Tag>Seeking: {sock.lookingFor}</Tag>
            </Space>
            <Paragraph style={{ marginBottom: 8 }}>{sock.bio}</Paragraph>
            <Text type="secondary">Last seen {sock.lastSeen}</Text>
            <div style={{ marginTop: 10 }}>
              {sock.interests.map((i) => <Tag key={i} bordered={false} color="gold">{i}</Tag>)}
            </div>
            <Flex align="center" gap={12} style={{ marginTop: 14 }}>
              <Text strong style={{ whiteSpace: 'nowrap' }}>Pair potential</Text>
              <Progress percent={potential} strokeColor={{ from: '#ff8fab', to: '#ff4d6d' }} />
            </Flex>
          </div>
        </Card>
      </div>
      <Flex justify="center" gap={22} style={{ marginTop: 18 }}>
        <Tooltip title="Leave in the drawer (←)">
          <Button shape="circle" size="large" icon={<CloseOutlined />} className="act act-pass" onClick={() => decide('pass')} />
        </Tooltip>
        <Tooltip title="Super Snug (↑)">
          <Button shape="circle" size="large" icon={<StarFilled />} className="act act-super" onClick={() => decide('super')} />
        </Tooltip>
        <Tooltip title="Pair up (→)">
          <Button shape="circle" size="large" icon={<HeartFilled />} className="act act-like" onClick={() => decide('like')} />
        </Tooltip>
      </Flex>
      <Paragraph type="secondary" style={{ textAlign: 'center', marginTop: 10, fontSize: 12 }}>Drag the card or use the arrow keys.</Paragraph>
    </div>
  )
}

function Chat({ match, onSend }: { match: Match; onSend: (text: string) => void }) {
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth' }), [match.messages.length])
  const typing = match.messages.at(-1)?.from === 'me'
  const send = () => {
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }
  return (
    <Flex vertical style={{ height: '100%' }}>
      <Flex vertical gap={8} style={{ flex: 1, overflow: 'auto', paddingBottom: 12 }}>
        {match.messages.map((m, i) => (
          <div key={i} className={`bubble bubble-${m.from}`}>{m.text}</div>
        ))}
        {typing && <div className="bubble bubble-them typing"><span /><span /><span /></div>}
        <div ref={end} />
      </Flex>
      <Space.Compact style={{ width: '100%' }}>
        <Input placeholder="Say something sweet (or about the dryer)" value={text} onChange={(e) => setText(e.target.value)} onPressEnter={send} />
        <Button type="primary" icon={<SendOutlined />} onClick={send}>Send</Button>
      </Space.Compact>
    </Flex>
  )
}

function Lab() {
  const { message, notification } = AntApp.useApp()
  const [me, setMe] = useState<Me>({ name: 'You', color: '#ef476f', accent: '#ffffff', pattern: 'stripes', length: 'crew', holes: 1, bio: 'Lost my other half in 2024. Ready to love again.', lookingFor: ['A matching pair'] })
  const [cards, setCards] = useState<SockProfile[]>(() => deck(8))
  const [matches, setMatches] = useState<Match[]>([])
  const [newPair, setNewPair] = useState<Match | null>(null)
  const [chatId, setChatId] = useState<number | null>(null)
  const chatRef = useRef<number | null>(null)
  chatRef.current = chatId
  const [profileOpen, setProfileOpen] = useState(false)
  const [lost, setLost] = useState(12408)
  const [swipes, setSwipes] = useState(0)

  // the dryer never sleeps
  useEffect(() => {
    const t = setInterval(() => setLost((n) => n + Math.floor(Math.random() * 3)), 1200)
    const d = setInterval(() => {
      setCards((cs) => {
        if (cs.length < 4) return cs
        const victim = cs[cs.length - 1]
        notification.info({ title: 'Dryer news', description: `${dryerHeadline()} (${victim.name} is gone.)`, placement: 'bottomRight', duration: 5 })
        return cs.slice(0, -1)
      })
    }, 23000)
    return () => {
      clearInterval(t)
      clearInterval(d)
    }
  }, [notification])

  useEffect(() => {
    if (cards.length < 3) setCards((cs) => [...cs, ...deck(6)])
  }, [cards.length])

  const verdict = useCallback(
    (v: Verdict) => {
      const sock = cards[0]
      setCards((cs) => cs.slice(1))
      setSwipes((n) => n + 1)
      if (!sock || v === 'pass') return
      const potential = pairPotential(me, sock)
      if (sock.secretlyPaired) {
        message.warning(`Turns out ${sock.name} is already in a pair. Their other half saw everything.`)
        return
      }
      const chance = potential / 100 * 0.75 + (v === 'super' ? 0.35 : 0.1)
      if (Math.random() < chance) {
        const m: Match = { sock, potential, unread: 1, messages: [{ from: 'them', text: opener(), at: Date.now() }] }
        setMatches((ms) => [m, ...ms])
        setNewPair(m)
      } else if (v === 'super') {
        message.info(`${sock.name} got your Super Snug and said they need some time in the drawer.`)
      }
    },
    [cards, me, message],
  )

  const send = (id: number, text: string) => {
    setMatches((ms) => ms.map((m) => (m.sock.id === id ? { ...m, messages: [...m.messages, { from: 'me', text, at: Date.now() }] } : m)))
    setTimeout(() => {
      setMatches((ms) =>
        ms.map((m) => (m.sock.id === id ? { ...m, unread: chatRef.current === id ? 0 : m.unread + 1, messages: [...m.messages, { from: 'them', text: sockReply(text), at: Date.now() }] } : m)),
      )
    }, 1100 + Math.random() * 1200)
  }

  const openChat = (id: number) => {
    setChatId(id)
    setMatches((ms) => ms.map((m) => (m.sock.id === id ? { ...m, unread: 0 } : m)))
  }

  const chat = matches.find((m) => m.sock.id === chatId)
  const top = cards[0]

  return (
    <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
      <Header className="sm-header">
        <a href="../../" className="back"><HomeOutlined /> Bonkers Lab</a>
        <Flex align="center" gap={10}>
          <span style={{ fontSize: 30 }}>🧦</span>
          <div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.1 }} className="logo">Sole Mates</Title>
            <Text type="secondary" className="hide-sm" style={{ display: 'block' }}>Every odd sock deserves a pair.</Text>
          </div>
        </Flex>
        <Button icon={<UserOutlined />} onClick={() => setProfileOpen(true)}>My sock profile</Button>
      </Header>

      <Content style={{ padding: '20px 20px 0', maxWidth: 1150, margin: '0 auto', width: '100%' }}>
        <Row gutter={[16, 16]}>
          <Col xs={8}><Card size="small"><Statistic title="Lost to dryers today" value={lost} styles={{ content: { color: '#ff4d6d' } }} /></Card></Col>
          <Col xs={8}><Card size="small"><Statistic title="Your pairs" value={matches.length} prefix={<HeartFilled style={{ color: '#ff4d6d' }} />} /></Card></Col>
          <Col xs={8}><Card size="small"><Statistic title="Socks you've judged" value={swipes} /></Card></Col>

          <Col xs={24} md={14}>
            <div style={{ maxWidth: 420, margin: '0 auto' }}>
              {top ? <Swiper key={top.id} sock={top} me={me} onVerdict={verdict} /> : <Empty description="Out of socks. Checking under the bed..." />}
            </div>
          </Col>

          <Col xs={24} md={10}>
            <Card title={<Space><HeartFilled style={{ color: '#ff4d6d' }} />Your pairs</Space>}>
              {matches.length === 0 ? (
                <Empty description="No pairs yet. Swipe right on a sock you could see yourself folded next to." />
              ) : (
                <Flex vertical gap={8}>
                  {matches.map((m) => (
                    <div key={m.sock.id} className="match-row" onClick={() => openChat(m.sock.id)}>
                      <Badge count={m.unread} size="small">
                        <Avatar size={52} style={{ background: '#fff0f3' }} icon={<Sock look={m.sock} size={34} />} />
                      </Badge>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Flex justify="space-between"><Text strong>{m.sock.name}</Text><Tag color="pink">{m.potential}%</Tag></Flex>
                        <Text type="secondary" ellipsis style={{ display: 'block' }}>{m.messages.at(-1)?.text}</Text>
                      </div>
                      <MessageOutlined />
                    </div>
                  ))}
                </Flex>
              )}
            </Card>
            <Card size="small" style={{ marginTop: 16 }} title="Your sock">
              <Flex align="center" gap={14}>
                <Sock look={me} size={70} />
                <div>
                  <Text strong>{me.name}</Text>
                  <Paragraph type="secondary" style={{ margin: 0 }}>{me.bio}</Paragraph>
                  <Button type="link" style={{ padding: 0 }} onClick={() => setProfileOpen(true)}>Edit your sock</Button>
                </div>
              </Flex>
            </Card>
          </Col>
        </Row>
      </Content>
      <Footer style={{ textAlign: 'center', background: 'transparent' }}>
        <Text type="secondary">Sole Mates · Part of the Bonkers Lab · No feet were consulted</Text>
      </Footer>

      <Modal open={!!newPair} footer={null} onCancel={() => setNewPair(null)} centered className="pair-modal">
        {newPair && (
          <div style={{ textAlign: 'center' }}>
            <div className="confetti" aria-hidden>{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * 0.12}s` }} />)}</div>
            <Title level={2} className="logo" style={{ marginBottom: 0 }}>It's a pair!</Title>
            <Paragraph type="secondary">You and {newPair.sock.name} have {newPair.potential}% pair potential.</Paragraph>
            <Flex justify="center" align="end" gap={4} style={{ margin: '6px 0 16px' }}>
              <Sock look={me} size={120} flip wiggle />
              <Sock look={newPair.sock} size={120} wiggle />
            </Flex>
            <Space>
              <Button onClick={() => setNewPair(null)}>Keep swiping</Button>
              <Button type="primary" icon={<MessageOutlined />} onClick={() => { openChat(newPair.sock.id); setNewPair(null) }}>Say hi</Button>
            </Space>
          </div>
        )}
      </Modal>

      <Drawer open={!!chat} onClose={() => setChatId(null)} size={420} title={chat && <Space><Sock look={chat.sock} size={28} />{chat.sock.name}</Space>} styles={{ body: { display: 'flex', flexDirection: 'column' } }}>
        {chat && <Chat match={chat} onSend={(t) => send(chat.sock.id, t)} />}
      </Drawer>

      <Drawer open={profileOpen} onClose={() => setProfileOpen(false)} size={440} title="My sock profile">
        <Flex justify="center" style={{ marginBottom: 12 }}><Sock look={me} size={150} /></Flex>
        <Form layout="vertical">
          <Form.Item label="Name"><Input value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} /></Form.Item>
          <Flex gap={16}>
            <Form.Item label="Main color"><ColorPicker value={me.color} onChange={(c) => setMe({ ...me, color: c.toHexString() })} /></Form.Item>
            <Form.Item label="Accent color"><ColorPicker value={me.accent} onChange={(c) => setMe({ ...me, accent: c.toHexString() })} /></Form.Item>
          </Flex>
          <Form.Item label="Pattern">
            <Select value={me.pattern} onChange={(p) => setMe({ ...me, pattern: p })} options={PATTERNS.map((p) => ({ value: p, label: p }))} />
          </Form.Item>
          <Form.Item label="Length">
            <Segmented block value={me.length} onChange={(l) => setMe({ ...me, length: l })} options={LENGTHS} />
          </Form.Item>
          <Form.Item label={`Holes: ${me.holes}`} extra="Be honest. Everyone can see your heel.">
            <Slider min={0} max={3} value={me.holes} onChange={(h) => setMe({ ...me, holes: h })} />
          </Form.Item>
          <Form.Item label="Bio"><Input.TextArea rows={3} value={me.bio} onChange={(e) => setMe({ ...me, bio: e.target.value })} /></Form.Item>
          <Form.Item label="Looking for">
            <Checkbox.Group value={me.lookingFor} onChange={(v) => setMe({ ...me, lookingFor: v })} options={LOOKING_FOR} />
          </Form.Item>
        </Form>
        <Text type="secondary">Pair potential is worked out from color, pattern, length and holes. Changes apply to the next sock you see.</Text>
      </Drawer>
    </Layout>
  )
}

export default function App() {
  return (
    <AntApp>
      <Lab />
    </AntApp>
  )
}
