import { useState } from 'react'
import { App, Button, Card, Col, Input, InputNumber, Progress, Rate, Row, Table, Tag } from 'antd'
import { FireFilled, SendOutlined } from '@ant-design/icons'
import { COMPETENCIES, ME, type Competency } from './data'
import { ratingLabel, reviewScore } from './rulings'
import type { PortalProps } from './types'
import { PageTitle, Scorchable, useScorch } from './ui'

const GOALS = [
  { goal: 'Grow hoard by 5% without anyone noticing', progress: 82 },
  { goal: 'Reduce accidental village scorching to zero', progress: 12 },
  { goal: 'Learn three new riddles (not the one about the egg)', progress: 66 },
  { goal: 'Attend one meeting without looming', progress: 4 },
]

const FIRE_TIPS = ['Not a flicker', 'Warm', 'Toasty', 'Blazing', 'Inferno']

export default function ReviewPage({ requests, onSubmit }: PortalProps) {
  const { message } = App.useApp()
  const [self, setSelf] = useState<Record<Competency, number>>({ hoarding: 5, menace: 4, fireSafety: 3, riddles: 3, teamwork: 3 })
  const [villages, setVillages] = useState(1)
  const [achievement, setAchievement] = useState('')
  const [scorching, scorch] = useScorch()
  const score = reviewScore({ self, villages, achievement })
  const lastReview = [...requests].reverse().find((r) => r.sub.kind === 'review' && r.ruling)

  const submit = () => {
    onSubmit({ kind: 'review', data: { self, villages, achievement } })
    scorch()
    message.success({ content: 'Review sent to Bramblescorch. He is pretending to read it.', icon: <span>📜</span> })
  }

  return (
    <div className="dh-stack">
      <PageTitle kicker="Performance · Cycle of the Ember Moon" title="Performance Review">
        Rate yourself honestly. Your manager has already rated you, honestly-ish. Fire safety counts double this cycle because of The Incident.
      </PageTitle>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Scorchable scorching={scorching}>
            <Card className="dh-card dh-form-card" title={`Self-review for ${ME.name}`}>
              <Table
                size="medium"
                pagination={false}
                rowKey="key"
                dataSource={COMPETENCIES}
                scroll={{ x: 520 }}
                columns={[
                  {
                    title: 'Competency',
                    dataIndex: 'label',
                    render: (_: string, c) => (
                      <div>
                        <strong>{c.label}</strong>
                        {c.key === 'fireSafety' && <Tag color="red" style={{ marginLeft: 6 }}>x2</Tag>}
                        <div className="dh-small">{c.hint}</div>
                      </div>
                    ),
                  },
                  {
                    title: 'You',
                    key: 'self',
                    width: 170,
                    render: (_: unknown, c) => (
                      <Rate
                        character={<FireFilled />}
                        value={self[c.key]}
                        tooltips={FIRE_TIPS}
                        onChange={(v) => setSelf((s) => ({ ...s, [c.key]: Math.max(1, v) }))}
                        className="dh-rate"
                      />
                    ),
                  },
                  {
                    title: 'Bramblescorch',
                    key: 'mgr',
                    width: 170,
                    render: (_: unknown, c) => <Rate character={<FireFilled />} value={c.manager} disabled className="dh-rate dh-rate-mgr" />,
                  },
                ]}
              />
              <Row gutter={16} style={{ marginTop: 16 }}>
                <Col xs={24} sm={9}>
                  <label className="dh-label" htmlFor="dh-villages">Villages scorched this cycle</label>
                  <InputNumber id="dh-villages" min={0} max={99} value={villages} onChange={(v) => setVillages(Number(v ?? 0))} style={{ width: '100%' }} />
                  <div className="dh-small">Target: 0. Stretch target: also 0.</div>
                </Col>
                <Col xs={24} sm={15}>
                  <label className="dh-label" htmlFor="dh-achieve">Proudest achievement</label>
                  <Input.TextArea
                    id="dh-achieve"
                    rows={2}
                    maxLength={160}
                    value={achievement}
                    onChange={(e) => setAchievement(e.target.value)}
                    placeholder="e.g. Acquired a crown. Did not set it on fire."
                  />
                </Col>
              </Row>
              <div className="dh-form-foot">
                <div className="dh-score">
                  <span className="dh-small">Predicted rating</span>
                  <strong>{score.toFixed(1)} / 5</strong>
                  <span>{ratingLabel(score)}</span>
                </div>
                <Button type="primary" icon={<SendOutlined />} onClick={submit}>
                  Submit for calibration
                </Button>
              </div>
            </Card>
          </Scorchable>
        </Col>
        <Col xs={24} lg={8}>
          <Card className="dh-card" title="Goals this cycle">
            {GOALS.map((g) => (
              <div key={g.goal} className="dh-goal">
                <div>{g.goal}</div>
                <Progress percent={g.progress} size="small" strokeColor={g.progress < 20 ? '#f87171' : '#f59e0b'} railColor="#3f1414" />
              </div>
            ))}
          </Card>
          <Card className="dh-card" title="Last calibrated rating" style={{ marginTop: 16 }}>
            {lastReview?.ruling ? (
              <div>
                <strong>{lastReview.ruling.rating}</strong>
                <div className="dh-small">{lastReview.ruling.judge}</div>
              </div>
            ) : (
              <div className="dh-small">None yet. The last one was eaten, which happens.</div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  )
}
