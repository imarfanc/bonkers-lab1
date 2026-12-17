import { Button, Flex, Progress, Segmented, Tag, Tooltip } from 'antd'
import { BulbOutlined, CustomerServiceOutlined, ExperimentOutlined, MessageOutlined, ReadOutlined, SmileOutlined } from '@ant-design/icons'
import Avatar from './Avatar'
import {
  MOOD_LABEL,
  PLANTS,
  SPOTS,
  issuesOf,
  moodOf,
  parentRating,
  spotName,
  type CareAction,
  type Mood,
  type PlantDef,
  type PlantId,
  type PlantState,
  type Stat,
  type World,
} from './plants'

export const MOOD_COLOR: Record<Mood, string> = {
  thriving: '#059669',
  content: '#16a34a',
  meh: '#ca8a04',
  sulking: '#ea580c',
  wilting: '#dc2626',
}

const STAT_META: Record<Stat, { label: string; icon: string; low: string; high: string }> = {
  water: { label: 'Water', icon: '💧', low: 'parched', high: 'soggy' },
  light: { label: 'Light', icon: '☀️', low: 'gloomy', high: 'scorched' },
  food: { label: 'Food', icon: '🧪', low: 'peckish', high: 'over-fed' },
  love: { label: 'Attention', icon: '💬', low: 'ignored', high: 'smothered' },
}

function Meter({ def, st, stat }: { def: PlantDef; st: PlantState; stat: Stat }) {
  const [lo, hi] = def.ideal[stat]
  const v = st[stat]
  const meta = STAT_META[stat]
  const state = v < lo ? meta.low : v > hi ? meta.high : 'just right'
  const ok = v >= lo && v <= hi
  return (
    <div className="meter">
      <Flex justify="space-between" className="meter-label">
        <span>{meta.icon} {meta.label}</span>
        <span className={ok ? 'meter-ok' : 'meter-bad'}>{state}</span>
      </Flex>
      <Tooltip title={`${def.name} likes ${lo}–${hi}. Currently ${Math.round(v)}.`}>
        <div className="meter-track">
          <div className="meter-band" style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
          <div className={`meter-fill ${ok ? '' : 'meter-fill-bad'}`} style={{ width: `${v}%` }} />
          <div className="meter-mark" style={{ left: `${v}%` }} />
        </div>
      </Tooltip>
    </div>
  )
}

export function CarePanel({ def, st, onCare }: { def: PlantDef; st: PlantState; onCare: (a: CareAction) => void }) {
  const mood = moodOf(st.health)
  const issues = issuesOf(def, st)
  const nearest = SPOTS.reduce((a, b) => (Math.abs(b.value - st.light) < Math.abs(a.value - st.light) ? b : a)).value
  return (
    <div className="care">
      <div className="care-hero" style={{ ['--plant' as string]: def.color }}>
        <Avatar def={def} health={st.health} size={92} />
        <div className="care-name">{def.name}</div>
        <div className="care-species">{def.species} · @{def.handle}</div>
        <Flex gap={6} justify="center" wrap style={{ marginTop: 8 }}>
          <Tag color={MOOD_COLOR[mood]} variant="filled">{MOOD_LABEL[mood]}</Tag>
          <Tag variant="filled">📍 {spotName(st.light)}</Tag>
        </Flex>
        <p className="care-bio">{def.bio}</p>
      </div>
      <Flex align="center" gap={14} className="care-health">
        <Progress type="circle" size={64} percent={Math.round(st.health)} strokeColor={MOOD_COLOR[mood]} format={(p) => <span className="care-health-num">{p}</span>} />
        <div>
          <div className="care-h">Health</div>
          <div className="care-sub">{issues.length === 0 ? 'No complaints. Suspicious, but lovely.' : `Main grievance: ${STAT_META[issues[0].stat].label.toLowerCase()} (${issues[0].issue}).`}</div>
        </div>
      </Flex>
      {(['water', 'light', 'food', 'love'] as Stat[]).map((s) => <Meter key={s} def={def} st={st} stat={s} />)}

      <div className="care-section">Water</div>
      <Flex gap={6} wrap>
        <Button onClick={() => onCare({ kind: 'water', amount: 12 })}>💧 Sip</Button>
        <Button onClick={() => onCare({ kind: 'water', amount: 28 })}>💧💧 Drink</Button>
        <Button danger onClick={() => onCare({ kind: 'water', amount: 55 })}>🚿 Flood</Button>
      </Flex>
      <div className="care-section"><BulbOutlined /> Spot</div>
      <Segmented block size="small" value={nearest} onChange={(v) => onCare({ kind: 'light', value: v as number })} options={SPOTS.map((s) => ({ label: s.short, value: s.value }))} />
      <div className="care-section"><ExperimentOutlined /> Food</div>
      <Button block onClick={() => onCare({ kind: 'feed' })}>🧪 Fertilise (a capful, allegedly)</Button>
      <div className="care-section"><MessageOutlined /> Talk to it</div>
      <div className="talk-grid">
        <Button icon={<SmileOutlined />} onClick={() => onCare({ kind: 'talk', talk: 'compliment' })}>Compliment</Button>
        <Button icon={<ReadOutlined />} onClick={() => onCare({ kind: 'talk', talk: 'poetry' })}>Read poetry</Button>
        <Button icon={<CustomerServiceOutlined />} onClick={() => onCare({ kind: 'talk', talk: 'music' })}>Smooth jazz</Button>
        <Button onClick={() => onCare({ kind: 'talk', talk: 'gossip' })}>🤫 Gossip</Button>
      </div>
      <p className="care-tip">Tip: gossip counts as attention, but the other pots can hear you.</p>
    </div>
  )
}

export function GroupPanel({ world, onOpen, onWaterAll }: { world: World; onOpen: (id: PlantId) => void; onWaterAll: () => void }) {
  const rating = parentRating(world)
  return (
    <div className="care">
      <div className="care-hero">
        <div className="care-group-emoji">🪟</div>
        <div className="care-name">The Windowsill Collective</div>
        <div className="care-species">6 plants · 1 human · 0 boundaries</div>
        <p className="care-bio">A group chat for everyone who lives on, near, or in the shadow of the windowsill. Admin: Monty (self-appointed).</p>
      </div>
      <div className="rating">
        <div className="care-h">Plant parent rating</div>
        <Progress percent={rating.score} strokeColor={{ from: '#86efac', to: '#059669' }} />
        <div className="rating-title">{rating.title}</div>
      </div>
      <div className="care-section">Members</div>
      <div className="members">
        {PLANTS.map((p) => {
          const st = world.plants[p.id]
          const mood = moodOf(st.health)
          return (
            <button key={p.id} className="member" onClick={() => onOpen(p.id)}>
              <Avatar def={p} health={st.health} size={38} />
              <div className="member-text">
                <div className="member-name">{p.name}</div>
                <div className="member-bar"><span style={{ width: `${st.health}%`, background: MOOD_COLOR[mood] }} /></div>
              </div>
              <span className="member-mood" style={{ color: MOOD_COLOR[mood] }}>{MOOD_LABEL[mood]}</span>
            </button>
          )
        })}
      </div>
      <Button type="primary" block style={{ marginTop: 14 }} onClick={onWaterAll}>🚿 Water everyone</Button>
      <p className="care-tip">Sir Reginald would like it noted that "everyone" should not include Sir Reginald.</p>
    </div>
  )
}
