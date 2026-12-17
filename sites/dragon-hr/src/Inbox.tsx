import { Button, Card, Empty, Steps, Tag } from 'antd'
import { CalendarOutlined, LoadingOutlined } from '@ant-design/icons'
import { STAGES } from './rulings'
import type { PortalProps } from './types'
import { PageTitle, Stamp } from './ui'

const KIND_LABEL = { leave: 'Leave', complaint: 'Complaint', review: 'Review' } as const

function ago(ms: number): string {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 60) return `${s}s ago, which is instant by dragon standards`
  return `${Math.round(s / 60)} min ago`
}

export default function Inbox({ requests, go }: PortalProps) {
  const list = [...requests].reverse()
  return (
    <div className="dh-stack">
      <PageTitle kicker="Workflow" title="The Council's Desk">
        Every form passes through four stages. At the end a dragon makes a ruling, which is final, binding and occasionally on fire.
      </PageTitle>
      {list.length === 0 ? (
        <Card className="dh-card">
          <Empty description="Nothing with the Council yet. Their desk is just ash and a single paperclip.">
            <Button type="primary" icon={<CalendarOutlined />} onClick={() => go('leave')}>
              Request some leave
            </Button>
          </Empty>
        </Card>
      ) : (
        list.map((r) => {
          const done = r.stage >= 4
          return (
            <Card key={r.id} className={`dh-card dh-req ${done ? 'done' : 'pending'} ${r.ruling ? `v-${r.ruling.verdict}` : ''}`}>
              <div className="dh-req-head">
                <div>
                  <Tag color="volcano">{KIND_LABEL[r.sub.kind]}</Tag>
                  <strong>{r.summary}</strong>
                  <div className="dh-small">
                    Ref {r.id} · sent {ago(r.submittedAt)}
                  </div>
                </div>
              </div>
              <Steps
                size="small"
                className="dh-steps"
                current={Math.min(r.stage, 3)}
                status={done ? (r.ruling && (r.ruling.verdict === 'denied' || r.ruling.verdict === 'eaten') ? 'error' : 'finish') : 'process'}
                items={STAGES.map((s, i) => ({
                  title: s.title,
                  content: s.content,
                  icon: !done && i === r.stage ? <LoadingOutlined /> : undefined,
                }))}
              />
              {r.ruling && (
                <div className="dh-ruling">
                  <Stamp text={r.ruling.stamp} verdict={r.ruling.verdict} big />
                  <div className="dh-ruling-copy">
                    <h3>{r.ruling.title}</h3>
                    <p>{r.ruling.body}</p>
                    <div className="dh-ruling-sign">Signed (with a claw): {r.ruling.judge}</div>
                  </div>
                </div>
              )}
            </Card>
          )
        })
      )}
    </div>
  )
}
