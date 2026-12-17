import { App, Button, Card, Col, Form, Input, InputNumber, Progress, Row, Select, Tag } from 'antd'
import { SendOutlined } from '@ant-design/icons'
import { COVER_OPTIONS, LEAVE_KINDS, START_BALANCES, START_SEASONS, type LeaveType } from './data'
import { formatDays, leaveDays, type LeaveForm } from './rulings'
import type { PortalProps } from './types'
import { PageTitle, Scorchable, useScorch } from './ui'

const CENTURY = 100

function CenturyPlanner({ booked, preview }: { booked: { start: number; years: number; label: string }[]; preview: number }) {
  const w = 600
  const x = (y: number) => 20 + (Math.min(y, CENTURY) / CENTURY) * (w - 40)
  const previewStart = booked.reduce((s, b) => Math.max(s, b.start + b.years), 2)
  return (
    <svg viewBox={`0 0 ${w} 96`} className="dh-planner" role="img" aria-label="Your next hundred years, with leave booked">
      <rect x="20" y="34" width={w - 40} height="26" rx="6" fill="#2a0f0f" stroke="#7f1d1d" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <line x1={x(i * 10)} x2={x(i * 10)} y1="30" y2="64" stroke="#7f1d1d" strokeDasharray="2 3" />
          <text x={x(i * 10)} y="80" textAnchor="middle" className="dh-svg-small">
            {i === 0 ? 'now' : `+${i * 10}y`}
          </text>
        </g>
      ))}
      {booked.map((b) => (
        <g key={`${b.start}-${b.label}`}>
          <rect x={x(b.start)} y="36" width={Math.max(3, x(b.start + b.years) - x(b.start))} height="22" rx="4" fill="#b91c1c" />
          <text x={x(b.start) + 4} y="26" className="dh-svg-small">
            {b.label}
          </text>
        </g>
      ))}
      {preview > 0 && previewStart < CENTURY && (
        <g className="dh-planner-preview">
          <rect
            x={x(previewStart)}
            y="36"
            width={Math.max(3, x(previewStart + preview) - x(previewStart))}
            height="22"
            rx="4"
            fill="rgba(251,146,60,0.35)"
            stroke="#fb923c"
            strokeDasharray="5 3"
          />
          <text x={x(previewStart) + 4} y="51" className="dh-svg-small dh-svg-zzz">
            zzz
          </text>
          {previewStart + preview > CENTURY && (
            <text x={w - 22} y="26" textAnchor="end" className="dh-svg-small">
              continues into the next century →
            </text>
          )}
        </g>
      )}
    </svg>
  )
}

export default function LeavePage({ balances, requests, onSubmit }: PortalProps) {
  const [form] = Form.useForm<LeaveForm>()
  const { message } = App.useApp()
  const [scorching, scorch] = useScorch()
  const type = Form.useWatch('type', form) ?? 'hibernation'
  const amount = Form.useWatch('amount', form) ?? 0
  const kind = LEAVE_KINDS.find((k) => k.key === type) ?? LEAVE_KINDS[0]
  const days = leaveDays(type, Number(amount) || 0)
  const left = balances[type]

  let cursor = 0
  const booked = requests
    .filter((r) => r.sub.kind === 'leave' && r.ruling?.deductDays && (r.sub.data.type === 'hibernation' || r.sub.data.type === 'sabbatical'))
    .map((r) => {
      const years = (r.ruling?.deductDays ?? 0) / 365
      const start = Math.max(cursor, 2)
      cursor = start + years
      return { start, years, label: r.sub.kind === 'leave' && r.sub.data.type === 'sabbatical' ? 'volcano' : 'hibernating' }
    })

  const submit = (v: LeaveForm) => {
    onSubmit({ kind: 'leave', data: { ...v, amount: Number(v.amount) } })
    scorch()
    message.success({ content: 'Request sent to the Council. It is now being sniffed.', icon: <span>📜</span> })
  }

  return (
    <div className="dh-stack">
      <PageTitle kicker="Time off" title="Leave & Hibernation">
        Book a long sleep, a molt, or a wellness day lying face down on gold. All requests are reviewed by a dragon within one to four business ages.
      </PageTitle>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={15}>
          <Scorchable scorching={scorching}>
            <Card className="dh-card dh-form-card" title="New leave request">
              <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                initialValues={{ type: 'hibernation', amount: 30, start: START_SEASONS[1], cover: COVER_OPTIONS[1] }}
                onFinish={submit}
              >
                <Row gutter={12}>
                  <Col xs={24} sm={14}>
                    <Form.Item name="type" label="Type of leave">
                      <Select options={LEAVE_KINDS.map((k) => ({ value: k.key, label: k.label }))} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={10}>
                    <Form.Item
                      name="amount"
                      label={`How long (${kind.unit})`}
                      rules={[{ required: true, message: 'Even dragons must say how long.' }]}
                    >
                      <InputNumber min={0} max={kind.unit === 'years' ? 1000 : 9999} style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                </Row>
                <div className="dh-hint">{kind.blurb}</div>
                <Row gutter={12}>
                  <Col xs={24} sm={12}>
                    <Form.Item name="start" label="Starting">
                      <Select options={START_SEASONS.map((s) => ({ value: s, label: s }))} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item name="cover" label="Who guards your hoard?">
                      <Select options={COVER_OPTIONS.map((s) => ({ value: s, label: s }))} />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="note" label="Note for the Council (optional)">
                  <Input.TextArea rows={2} maxLength={240} showCount placeholder="e.g. I will be very grumpy if woken. Like, village-grumpy." />
                </Form.Item>
                <div className="dh-form-foot">
                  <div className={`dh-balance-check ${days > left ? 'over' : ''}`}>
                    {days > left
                      ? `That is more than you have (${formatDays(left, kind.unit)}). The Council will notice.`
                      : `After this you would have ${formatDays(left - days, kind.unit)} left.`}
                  </div>
                  <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
                    Send to the Council
                  </Button>
                </div>
              </Form>
            </Card>
          </Scorchable>
        </Col>
        <Col xs={24} lg={9}>
          <Card className="dh-card" title="Your balances">
            <div className="dh-balances">
              {LEAVE_KINDS.map((k) => {
                const b = balances[k.key as LeaveType]
                const pct = Math.round((b / START_BALANCES[k.key]) * 100)
                return (
                  <div key={k.key} className="dh-balance">
                    <div className="dh-balance-top">
                      <span>{k.label}</span>
                      <Tag color={pct < 30 ? 'red' : 'volcano'}>{formatDays(b, k.unit)}</Tag>
                    </div>
                    <Progress percent={pct} showInfo={false} strokeColor={{ '0%': '#f59e0b', '100%': '#dc2626' }} railColor="#3f1414" size="small" />
                  </div>
                )
              })}
            </div>
          </Card>
        </Col>
      </Row>

      <Card className="dh-card" title="Hibernation planner · your next 100 years">
        <CenturyPlanner booked={booked} preview={kind.unit === 'years' ? Number(amount) || 0 : 0} />
        <div className="dh-small">
          Red is approved. The dashed orange block is the request you are typing. Day-sized leave is too small to see at this scale, like a knight.
        </div>
      </Card>
    </div>
  )
}
