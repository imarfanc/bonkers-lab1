import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { App as AntApp, Badge, Button, Drawer, Input, Popover, Segmented, Tooltip } from 'antd'
import {
  ArrowLeftOutlined,
  CaretRightOutlined,
  FastForwardOutlined,
  HeartOutlined,
  HomeOutlined,
  PauseOutlined,
  SendOutlined,
  SmileOutlined,
} from '@ant-design/icons'
import Avatar, { GroupAvatar } from './Avatar'
import { CarePanel, GroupPanel, MOOD_COLOR } from './CarePanel'
import {
  MOOD_LABEL,
  PLANT,
  PLANTS,
  attend,
  care,
  clock,
  groupResponders,
  initialWorld,
  moodOf,
  parentRating,
  pick,
  replyTo,
  spotName,
  tick,
  timeOnly,
  type CareAction,
  type ChatId,
  type Outgoing,
  type PlantId,
  type World,
} from './plants'

type Sender = PlantId | 'me' | 'system'

interface Reaction {
  emoji: string
  by: (PlantId | 'me')[]
}

interface Msg {
  id: number
  chat: ChatId
  from: Sender
  text: string
  at: number
  reactions: Reaction[]
  status?: 'sent' | 'delivered' | 'read'
  readBy?: PlantId[]
  readAt?: number
  ignored?: boolean
}

const REACTIONS = ['💚', '😂', '😮', '😢', '👍', '🌱']
const CHATS: ChatId[] = ['group', 'fern', 'cactus', 'monstera', 'basil', 'lily', 'pothos']
const QUICK: Record<'group' | 'dm', string[]> = {
  group: ['Morning everyone ☀️', 'Who is the favourite? (kidding)', 'Pesto tonight?', 'Sorry, been busy!'],
  dm: ['How are you?', 'Sorry!', 'Water incoming 💧', 'You look beautiful today', 'Thinking of pruning…'],
}

const chatName = (c: ChatId) => (c === 'group' ? 'The Windowsill Collective' : PLANT[c].name)

function seed(): Msg[] {
  let id = 1
  const m = (chat: ChatId, from: Sender, text: string, at: number): Msg => ({ id: id++, chat, from, text, at, reactions: [] })
  return [
    m('group', 'system', 'Monty added you to The Windowsill Collective', 400),
    m('group', 'fern', 'Good morning, fellow chlorophyll enjoyers.', 412),
    m('group', 'monstera', 'Morning!! New leaf incoming, stay tuned 👀', 413),
    m('group', 'cactus', 'Please keep the group for emergencies.', 415),
    m('group', 'basil', 'Is it an emergency that I am a bit dry? Sorry. Not an emergency. Sorry.', 418),
    m('group', 'pothos', '👍', 419),
    m('group', 'lily', '*yawns glamorously*', 431),
    m('fern', 'fern', 'Do you ever think about rain? I think about rain.', 440),
    m('cactus', 'cactus', 'Someone watered me at 06:00. I have questions.', 395),
    m('monstera', 'monstera', 'Did you see my new leaf? You did not like it. I checked.', 445),
    m('basil', 'basil', 'Hi! Sorry! Quick question! Am I a herb or am I an ingredient?', 455),
    m('lily', 'lily', 'Darling, it is very dark in this corner. Is that a choice you made?', 460),
    m('pothos', 'pothos', '👍', 300),
  ].map((msg) => (msg.from === 'pothos' && msg.chat === 'group' ? { ...msg, reactions: [{ emoji: '🙃', by: ['cactus'] }] } : msg))
}

function useMedia(query: string): boolean {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

function names(ids: PlantId[]): string {
  const n = ids.map((id) => PLANT[id].name)
  if (n.length <= 1) return n[0] ?? ''
  if (n.length === 2) return `${n[0]} and ${n[1]}`
  return `${n.length} plants`
}

function Bubble({ msg, prev, onReact, isGroup }: { msg: Msg; prev?: Msg; onReact: (id: number, emoji: string) => void; isGroup: boolean }) {
  const [open, setOpen] = useState(false)
  if (msg.from === 'system') return <div className="sys">{msg.text}</div>
  const mine = msg.from === 'me'
  const def = mine ? null : PLANT[msg.from as PlantId]
  const first = !prev || prev.from !== msg.from || msg.at - prev.at > 30
  const picker = (
    <div className="react-picker">
      {REACTIONS.map((e) => (
        <button key={e} onClick={() => { onReact(msg.id, e); setOpen(false) }} aria-label={`React ${e}`}>{e}</button>
      ))}
    </div>
  )
  return (
    <div className={`row ${mine ? 'row-me' : 'row-them'} ${first ? 'row-first' : ''}`}>
      {!mine && <div className="row-avatar">{first && def && <Avatar def={def} health={100} size={30} />}</div>}
      <div className="row-body">
        {!mine && isGroup && first && def && <div className="row-name" style={{ color: def.color }}>{def.name}</div>}
        <Popover content={picker} open={open} onOpenChange={setOpen} trigger="click" placement={mine ? 'topRight' : 'topLeft'} arrow={false}>
          <div className={`bubble ${mine ? 'bubble-me' : 'bubble-them'}`} style={def ? { ['--plant' as string]: def.color } : undefined} role="button" tabIndex={0}>
            <span className="bubble-text">{msg.text}</span>
            <span className="bubble-meta">
              {timeOnly(msg.at)}
              {mine && <span className={`ticks ${msg.status === 'read' ? 'ticks-read' : ''}`}>{msg.status === 'sent' ? '✓' : '✓✓'}</span>}
            </span>
          </div>
        </Popover>
        {msg.reactions.length > 0 && (
          <div className="reactions">
            {msg.reactions.map((r) => (
              <button key={r.emoji} className={`reaction ${r.by.includes('me') ? 'reaction-mine' : ''}`} onClick={() => onReact(msg.id, r.emoji)} title={r.by.map((b) => (b === 'me' ? 'You' : PLANT[b].name)).join(', ')}>
                {r.emoji}{r.by.length > 1 && <span>{r.by.length}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Typing({ ids, isGroup }: { ids: PlantId[]; isGroup: boolean }) {
  return (
    <>
      {ids.map((id) => (
        <div key={id} className="row row-them row-first">
          <div className="row-avatar"><Avatar def={PLANT[id]} health={100} size={30} /></div>
          <div className="row-body">
            {isGroup && <div className="row-name" style={{ color: PLANT[id].color }}>{PLANT[id].name}</div>}
            <div className="bubble bubble-them typing" style={{ ['--plant' as string]: PLANT[id].color }}><i /><i /><i /></div>
          </div>
        </div>
      ))}
    </>
  )
}

function Messenger() {
  const [world, setWorld] = useState<World>(initialWorld)
  const worldRef = useRef(world)
  const [msgs, setMsgs] = useState<Msg[]>(seed)
  const nextId = useRef(100)
  const [active, setActive] = useState<ChatId>('group')
  const [view, setView] = useState<'list' | 'chat'>('list')
  const [typing, setTyping] = useState<Partial<Record<ChatId, PlantId[]>>>({})
  const [unread, setUnread] = useState<Partial<Record<ChatId, number>>>({ fern: 1, cactus: 1, monstera: 1, basil: 1, lily: 1, pothos: 1 })
  const [speed, setSpeed] = useState(1)
  const [banner, setBanner] = useState<{ key: number; chat: ChatId; from: PlantId; text: string } | null>(null)
  const [careOpen, setCareOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const narrow = useMedia('(max-width: 760px)')
  const wide = useMedia('(min-width: 1100px)')

  const timers = useRef(new Set<number>())
  const busy = useRef<Partial<Record<PlantId, number>>>({})
  const activeRef = useRef(active)
  const visibleRef = useRef(true)
  const speedRef = useRef(speed)
  activeRef.current = active
  visibleRef.current = !narrow || view === 'chat'
  speedRef.current = speed

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => { timers.current.delete(id); fn() }, ms)
    timers.current.add(id)
  }, [])
  useEffect(() => {
    const set = timers.current
    return () => { set.forEach((id) => window.clearTimeout(id)); set.clear() }
  }, [])

  const updateWorld = useCallback((w: World) => { worldRef.current = w; setWorld(w) }, [])

  const react = useCallback((id: number, emoji: string, by: PlantId | 'me') => {
    setMsgs((ms) => ms.map((m) => {
      if (m.id !== id) return m
      const existing = m.reactions.find((r) => r.emoji === emoji)
      let reactions: Reaction[]
      if (existing?.by.includes(by)) {
        reactions = m.reactions.map((r) => (r.emoji === emoji ? { ...r, by: r.by.filter((b) => b !== by) } : r)).filter((r) => r.by.length)
      } else if (existing) {
        reactions = m.reactions.map((r) => (r.emoji === emoji ? { ...r, by: [...r.by, by] } : r))
      } else {
        reactions = [...m.reactions, { emoji, by: [by] }]
      }
      return { ...m, reactions }
    }))
  }, [])

  const addMsg = useCallback((m: Omit<Msg, 'id' | 'at' | 'reactions'>) => {
    const msg: Msg = { ...m, id: nextId.current++, at: worldRef.current.minute, reactions: [] }
    setMsgs((ms) => [...ms.slice(-400), msg])
    const seen = msg.chat === activeRef.current && visibleRef.current
    if (msg.from !== 'me' && msg.from !== 'system') {
      if (!seen) {
        setUnread((u) => ({ ...u, [msg.chat]: (u[msg.chat] ?? 0) + 1 }))
        setBanner({ key: msg.id, chat: msg.chat, from: msg.from, text: msg.text })
      }
      if (msg.chat === 'group' && Math.random() < 0.35) {
        const other = pick(PLANTS.filter((p) => p.id !== msg.from), Math.random)
        later(() => react(msg.id, pick(other.reacts, Math.random), other.id), 1200 + Math.random() * 2500)
      }
    }
    return msg.id
  }, [later, react])

  /** A plant reads, types for a bit (longer for longer messages) and then sends. One message at a time per plant. */
  const deliver = useCallback((out: Outgoing, wait = 0) => {
    const pace = speedRef.current >= 3 ? 0.6 : 1
    const typingFor = Math.min(3400, Math.max(900, out.text.length * 42)) * pace
    const now = Date.now()
    const start = Math.max(now + wait + 300 + Math.random() * 700, busy.current[out.from] ?? 0)
    busy.current[out.from] = start + typingFor + 250
    later(() => setTyping((t) => ({ ...t, [out.chat]: [...(t[out.chat] ?? []).filter((x) => x !== out.from), out.from] })), start - now)
    later(() => {
      setTyping((t) => ({ ...t, [out.chat]: (t[out.chat] ?? []).filter((x) => x !== out.from) }))
      addMsg({ chat: out.chat, from: out.from, text: out.text })
    }, start - now + typingFor)
  }, [later, addMsg])

  // The passage of time, and with it, the complaints.
  useEffect(() => {
    if (!speed) return
    const id = window.setInterval(() => {
      const r = tick(worldRef.current, 4 * speed)
      updateWorld(r.world)
      r.events.forEach((e) => deliver(e))
    }, 1000)
    return () => window.clearInterval(id)
  }, [speed, deliver, updateWorld])

  useEffect(() => {
    if (!banner) return
    const id = window.setTimeout(() => setBanner(null), 3600)
    return () => window.clearTimeout(id)
  }, [banner])

  const open = (c: ChatId) => {
    setActive(c)
    setView('chat')
    setUnread((u) => ({ ...u, [c]: 0 }))
    setDraft('')
    setBanner((b) => (b?.chat === c ? null : b))
  }
  useEffect(() => {
    if (!narrow || view === 'chat') setUnread((u) => (u[active] ? { ...u, [active]: 0 } : u))
  }, [narrow, view, active])

  const setStatus = (id: number, patch: Partial<Msg>) => setMsgs((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch, readBy: patch.readBy ? [...new Set([...(m.readBy ?? []), ...patch.readBy])] : m.readBy } : m)))

  const send = (text: string) => {
    const body = text.trim()
    if (!body) return
    const chat = active
    const id = addMsg({ chat, from: 'me', text: body, status: 'sent', readBy: [] })
    setDraft('')
    later(() => setStatus(id, { status: 'delivered' }), 450)
    if (chat === 'group') {
      const responders = groupResponders(body, worldRef.current)
      PLANTS.forEach((p, i) => later(() => setStatus(id, { status: 'read', readBy: [p.id], readAt: worldRef.current.minute }), 700 + i * 380 + Math.random() * 500))
      responders.forEach((pid, i) => {
        updateWorld(attend(worldRef.current, pid, 2))
        const reply = replyTo(PLANT[pid], worldRef.current.plants[pid], body)
        if (reply) deliver({ chat, from: pid, text: reply }, 900 + i * 900)
      })
      if (Math.random() < 0.35) {
        const p = pick(PLANTS, Math.random)
        later(() => react(id, pick(p.reacts, Math.random), p.id), 2000 + Math.random() * 2000)
      }
    } else {
      updateWorld(attend(worldRef.current, chat, 6))
      const def = PLANT[chat]
      const reply = replyTo(def, worldRef.current.plants[chat], body)
      const readAt = 800 + Math.random() * 1400
      later(() => setStatus(id, { status: 'read', readBy: [chat], readAt: worldRef.current.minute, ignored: !reply }), readAt)
      if (reply) deliver({ chat, from: chat, text: reply }, readAt)
      if (Math.random() < 0.25) later(() => react(id, pick(def.reacts, Math.random), chat), readAt + 400)
    }
  }

  const doCare = (id: PlantId, action: CareAction) => {
    const r = care(worldRef.current, id, action)
    updateWorld(r.world)
    addMsg({ chat: id, from: 'system', text: r.note })
    deliver({ chat: id, from: id, text: r.reply }, 200)
    r.group.forEach((g) => deliver(g, 2200))
  }

  const waterAll = () => {
    addMsg({ chat: 'group', from: 'system', text: '🚿 You watered everyone. Sir Reginald was not consulted.' })
    let w = worldRef.current
    PLANTS.forEach((p, i) => {
      const r = care(w, p.id, { kind: 'water', amount: 25 })
      w = r.world
      deliver({ chat: 'group', from: p.id, text: r.reply }, 300 + i * 500)
    })
    updateWorld(w)
  }

  const onReact = (msgId: number, emoji: string) => {
    const m = msgs.find((x) => x.id === msgId)
    react(msgId, emoji, 'me')
    if (m && m.from !== 'me' && m.from !== 'system' && !m.reactions.find((r) => r.emoji === emoji)?.by.includes('me')) {
      updateWorld(attend(worldRef.current, m.from, 3))
    }
  }

  const byChat = useMemo(() => {
    const map: Partial<Record<ChatId, Msg[]>> = {}
    for (const m of msgs) (map[m.chat] ??= []).push(m)
    return map
  }, [msgs])

  const body = useRef<HTMLDivElement>(null)
  const thread = byChat[active] ?? []
  const typingHere = typing[active] ?? []
  useEffect(() => {
    const el = body.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [thread.length, typingHere.length, active, view])

  const rating = parentRating(world)
  const isGroup = active === 'group'
  const plantHere = isGroup ? null : PLANT[active]
  const stHere = plantHere ? world.plants[plantHere.id] : null
  const lastMine = [...thread].reverse().find((m) => m.from === 'me')
  const headerStatus = typingHere.length
    ? `${names(typingHere)} ${typingHere.length > 1 ? 'are' : 'is'} typing…`
    : isGroup
      ? '6 plants, 1 human (you)'
      : lastMine?.ignored
        ? 'left you on read'
        : stHere ? `${MOOD_LABEL[moodOf(stHere.health)].toLowerCase()} · ${spotName(stHere.light).toLowerCase()}` : ''

  const panel = plantHere && stHere
    ? <CarePanel def={plantHere} st={stHere} onCare={(a) => doCare(plantHere.id, a)} />
    : <GroupPanel world={world} onOpen={(id) => { open(id); setCareOpen(false) }} onWaterAll={waterAll} />

  return (
    <div className="pc-page">
      <header className="pc-top">
        <a href="../../" className="pc-lab"><HomeOutlined /> Bonkers Lab</a>
        <div className="pc-brand"><span className="pc-brand-pot">🪴</span> Plant Chat</div>
        <div className="pc-clock">
          <span className="pc-time">{clock(world.minute)}</span>
          <Segmented size="small" value={speed} onChange={(v) => setSpeed(v as number)}
            options={[{ value: 0, icon: <PauseOutlined />, title: 'Pause time' }, { value: 1, icon: <CaretRightOutlined />, title: 'Normal speed' }, { value: 3, icon: <FastForwardOutlined />, title: 'Fast: plants get needy quicker' }]} />
        </div>
      </header>

      {banner && (
        <button key={banner.key} className="push" onClick={() => open(banner.chat)}>
          <Avatar def={PLANT[banner.from]} health={world.plants[banner.from].health} size={36} />
          <span className="push-text">
            <b>{banner.chat === 'group' ? `${PLANT[banner.from].name} in The Windowsill Collective` : PLANT[banner.from].name}</b>
            <span>{banner.text}</span>
          </span>
        </button>
      )}

      <div className={`pc-app view-${view}`}>
        <aside className="pc-list">
          <div className="pc-list-head">
            <div className="pc-list-title">Chats</div>
            <Tooltip title={rating.title}>
              <div className="pc-rating"><HeartOutlined /> {rating.score}%</div>
            </Tooltip>
          </div>
          <div className="pc-search">🔍 Search (your plants are all here, you only have six)</div>
          {CHATS.map((c) => {
            const list = byChat[c] ?? []
            const last = list[list.length - 1]
            const t = typing[c] ?? []
            const def = c === 'group' ? null : PLANT[c]
            const st = def ? world.plants[def.id] : null
            const preview = t.length
              ? `${c === 'group' ? `${names(t)} ` : ''}typing…`
              : last
                ? `${last.from === 'me' ? 'You: ' : c === 'group' && last.from !== 'system' ? `${PLANT[last.from as PlantId].name}: ` : ''}${last.text}`
                : 'Say hello'
            return (
              <button key={c} className={`chat-item ${active === c ? 'chat-item-on' : ''}`} onClick={() => open(c)}>
                {def && st ? <Avatar def={def} health={st.health} online={st.health >= 22} /> : <GroupAvatar />}
                <span className="chat-item-text">
                  <span className="chat-item-top">
                    <span className="chat-item-name">{chatName(c)}{c === 'group' && <span className="pin">📌</span>}</span>
                    <span className="chat-item-time">{last ? timeOnly(last.at) : ''}</span>
                  </span>
                  <span className="chat-item-bottom">
                    <span className={`chat-item-preview ${t.length ? 'is-typing' : ''}`}>{preview}</span>
                    {(unread[c] ?? 0) > 0 && <Badge count={unread[c]} color="#059669" />}
                  </span>
                  {st && def && <span className="chat-item-mood" style={{ color: MOOD_COLOR[moodOf(st.health)] }}>{MOOD_LABEL[moodOf(st.health)]}</span>}
                </span>
              </button>
            )
          })}
        </aside>

        <main className="pc-convo">
          <div className="convo-head">
            {narrow && <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => setView('list')} aria-label="Back to chats" />}
            {plantHere && stHere ? <Avatar def={plantHere} health={stHere.health} size={40} online={stHere.health >= 22} /> : <GroupAvatar size={40} />}
            <div className="convo-title">
              <div className="convo-name">{chatName(active)}</div>
              <div className={`convo-status ${typingHere.length ? 'is-typing' : ''}`}>{headerStatus}</div>
            </div>
            {!wide && (
              <Button shape="round" onClick={() => setCareOpen(true)} className="care-btn">
                {isGroup ? '👥 Members' : '🪴 Care'}
              </Button>
            )}
          </div>
          <div className="convo-body" ref={body}>
            {thread.map((m, i) => {
              const day = Math.floor(m.at / 1440)
              const newDay = i === 0 || Math.floor(thread[i - 1].at / 1440) !== day
              return (
                <div key={m.id}>
                  {newDay && <div className="convo-day">Day {day + 1}</div>}
                  <Bubble msg={m} prev={newDay ? undefined : thread[i - 1]} onReact={onReact} isGroup={isGroup} />
                </div>
              )
            })}
            {lastMine && lastMine.status === 'read' && (
              <div className="receipt">
                {isGroup
                  ? <>Read by {(lastMine.readBy ?? []).map((id) => <span key={id} title={PLANT[id].name}>{PLANT[id].emoji}</span>)}</>
                  : lastMine.ignored ? <>Read {timeOnly(lastMine.readAt ?? lastMine.at)} · <i>no reply. Bold.</i></> : <>Read {timeOnly(lastMine.readAt ?? lastMine.at)}</>}
              </div>
            )}
            <Typing ids={typingHere} isGroup={isGroup} />
          </div>
          <div className="quick">
            {QUICK[isGroup ? 'group' : 'dm'].map((q) => <button key={q} onClick={() => send(q)}>{q}</button>)}
          </div>
          <form className="composer" onSubmit={(e) => { e.preventDefault(); send(draft) }}>
            <SmileOutlined className="composer-icon" />
            <Input variant="borderless" placeholder={isGroup ? 'Message the windowsill…' : `Message ${plantHere?.name}…`} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={300} />
            <Button type="primary" shape="circle" htmlType="submit" icon={<SendOutlined />} disabled={!draft.trim()} aria-label="Send" />
          </form>
        </main>

        {wide && <aside className="pc-care">{panel}</aside>}
      </div>

      {!wide && (
        <Drawer open={careOpen} onClose={() => setCareOpen(false)} placement={narrow ? 'bottom' : 'right'} size={narrow ? '85%' : 380} title={isGroup ? 'Members' : `Look after ${plantHere?.name}`} className="care-drawer">
          {panel}
        </Drawer>
      )}

      <footer className="pc-foot">Plant Chat · Part of the Bonkers Lab · No plants were overwatered in the making of this app (one was, and has not let it go)</footer>
    </div>
  )
}

export default function App() {
  return (
    <AntApp>
      <Messenger />
    </AntApp>
  )
}
