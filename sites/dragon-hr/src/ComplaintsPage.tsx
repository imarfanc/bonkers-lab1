import { App, Button, Card, Col, Form, Input, InputNumber, Radio, Rate, Row, Select, Slider, Table, Tag } from 'antd'
import { SendOutlined, SunOutlined } from '@ant-design/icons'
import { INCIDENTS, KNIGHT_CASES, OUTCOMES } from './data'
import type { ComplaintForm } from './rulings'
import type { PortalProps } from './types'
import { PageTitle, Scorchable, useScorch } from './ui'

const ANNOY_MARKS = { 1: 'mild', 5: 'smoking', 10: 'volcanic' }

interface CaseRow {
  key: string
  knight: string
  incident: string
  status: string
  heat: number
}

const STATUS_COLOR: Record<string, string> = {
  'Under review': 'orange',
  'With the Council': 'orange',
  Upheld: 'green',
  'Upheld*': 'lime',
  Escalated: 'magenta',
  Denied: 'red',
  'Time-barred': 'default',
  Eaten: 'purple',
  Mediation: 'blue',
}

export default function ComplaintsPage({ requests, onSubmit }: PortalProps) {
  const [form] = Form.useForm<ComplaintForm>()
  const { message } = App.useApp()
  const [scorching, scorch] = useScorch()
  const outcome = Form.useWatch('outcome', form)

  const mine: CaseRow[] = requests
    .filter((r) => r.sub.kind === 'complaint')
    .map((r) => {
      const d = r.sub.kind === 'complaint' ? r.sub.data : null
      const stamp = r.ruling?.stamp ?? ''
      const status = !r.ruling
        ? 'With the Council'
        : r.ruling.verdict === 'eaten'
          ? 'Eaten'
          : stamp.startsWith('UPHELD*')
            ? 'Upheld*'
            : stamp.startsWith('UPHELD')
              ? 'Upheld'
              : r.ruling.verdict === 'escalated'
                ? 'Escalated'
                : stamp === 'TIME-BARRED'
                  ? 'Time-barred'
                  : 'Denied'
      return {
        key: r.id,
        knight: d?.knight || 'Unnamed knight',
        incident: INCIDENTS.find((i) => i.key === d?.incident)?.label ?? '',
        status,
        heat: d?.annoyance ?? 5,
      }
    })
    .reverse()

  const submit = (v: ComplaintForm) => {
    onSubmit({ kind: 'complaint', data: { ...v, knight: v.knight.trim() } })
    scorch()
    message.success({ content: 'Complaint filed. A copy has been sent to the knight, by fire.', icon: <span>🔥</span> })
    form.resetFields(['knight', 'details'])
  }

  return (
    <div className="dh-stack">
      <PageTitle kicker="Workplace relations" title="Knight Complaints">
        Has a knight trespassed, poked, sung, or "rescued" someone who was perfectly happy? File it here. Please do not eat the knight before HR has replied.
      </PageTitle>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Scorchable scorching={scorching}>
            <Card className="dh-card dh-form-card" title="Form K-1: Report a knight">
              <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                initialValues={{ incident: 'poking', shine: 3, annoyance: 6, moonsAgo: 1, outcome: 'warning' }}
                onFinish={submit}
              >
                <Row gutter={12}>
                  <Col xs={24} sm={14}>
                    <Form.Item name="knight" label="Name of knight" rules={[{ required: true, whitespace: true, message: 'Which knight? They all look the same in the helmet.' }]}>
                      <Input placeholder="e.g. Sir Clanksalot of the Damp Moors" maxLength={60} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={10}>
                    <Form.Item name="moonsAgo" label="How many moons ago?">
                      <InputNumber min={0} max={9999} style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="incident" label="What happened">
                  <Select options={INCIDENTS.map((i) => ({ value: i.key, label: i.label }))} />
                </Form.Item>
                <Row gutter={12}>
                  <Col xs={24} sm={10}>
                    <Form.Item name="shine" label="Shininess of armour">
                      <Rate character={<SunOutlined />} className="dh-rate dh-rate-shine" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={14}>
                    <Form.Item name="annoyance" label="How annoyed are you?">
                      <Slider min={1} max={10} marks={ANNOY_MARKS} />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="outcome" label="Outcome you would like">
                  <Radio.Group className="dh-radio-stack" options={OUTCOMES.map((o) => ({ value: o.key, label: o.label }))} />
                </Form.Item>
                {outcome === 'eat' && <div className="dh-warn">Heads up: Legal reads every Form 9-D request out loud at the Friday lunch.</div>}
                <Form.Item name="details" label="Details">
                  <Input.TextArea rows={3} maxLength={400} showCount placeholder="Describe the incident. Mention the horse if relevant. It is usually relevant." />
                </Form.Item>
                <div className="dh-form-foot">
                  <span className="dh-small">Complaints are confidential, except from dragons, who can smell them.</span>
                  <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
                    File complaint
                  </Button>
                </div>
              </Form>
            </Card>
          </Scorchable>
        </Col>
        <Col xs={24} lg={10}>
          <Card className="dh-card" title="Case log">
            <Table<CaseRow>
              size="small"
              pagination={{ pageSize: 6, hideOnSinglePage: true }}
              dataSource={[...mine, ...KNIGHT_CASES]}
              scroll={{ x: 420 }}
              columns={[
                { title: 'Knight', dataIndex: 'knight', render: (v: string, r) => (<div><strong>{v}</strong><div className="dh-small">{r.incident}</div></div>) },
                { title: 'Heat', dataIndex: 'heat', width: 70, render: (v: number) => <span className="dh-heat" title={`${v}/10`}>{'🔥'.repeat(Math.max(1, Math.round(v / 3.4)))}</span> },
                { title: 'Status', dataIndex: 'status', width: 120, render: (v: string) => <Tag color={STATUS_COLOR[v] ?? 'default'}>{v}</Tag> },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
