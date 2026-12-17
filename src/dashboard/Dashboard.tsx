import { useMemo, useState, type ReactNode } from 'react'
import { Button, Card, Col, Flex, Input, Layout, Row, Space, Table, Tag, Typography, type TableColumnsType } from 'antd'
import { ArrowRightOutlined, BookOutlined, GithubOutlined } from '@ant-design/icons'
import { GLOSSARY, REPO_URL, type GlossaryTerm } from '../../shared/glossary'
import Sock from '../../sites/sole-mates/src/Sock'

const { Title, Text, Paragraph } = Typography

const KIND_COLOR: Record<GlossaryTerm['kind'], string> = {
  Structure: 'purple',
  Site: 'magenta',
  Publishing: 'blue',
  'Inside a site': 'gold',
}

interface SiteInfo {
  slug: string
  name: string
  tagline: string
  pitch: string
  tags: string[]
  preview: ReactNode
  bg: string
}

function Starfield() {
  const stars = useMemo(() => Array.from({ length: 70 }, () => [Math.random() * 100, Math.random() * 100, Math.random() * 2 + 0.5, Math.random() * 3]), [])
  return (
    <div className="starfield">
      {stars.map(([x, y, s, d], i) => (
        <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }} />
      ))}
      <div className="planet" />
      <div className="hole" />
    </div>
  )
}

const SITES: SiteInfo[] = [
  {
    slug: 'pocket-universe',
    name: 'Pocket Universe',
    tagline: 'Pocket Universe Ops Console',
    pitch: 'A very serious enterprise dashboard for running a very small universe. Seed nebulae, approve changes to gravity, and handle complaints from civilizations.',
    tags: ['gravity simulation', 'canvas', 'dark theme'],
    preview: <Starfield />,
    bg: '#05060d',
  },
  {
    slug: 'sole-mates',
    name: 'Sole Mates',
    tagline: 'A dating app for odd socks',
    pitch: 'Swipe on generated socks, find your pair, chat about the dryer, and try not to get taken by the Dryer yourself.',
    tags: ['swipe cards', 'generated SVG', 'chat'],
    preview: (
      <Flex justify="center" align="end" gap={0} style={{ height: '100%', paddingTop: 18 }}>
        <Sock look={{ color: '#ef476f', accent: '#ffffff', pattern: 'stripes', length: 'crew', holes: 1 }} size={110} flip wiggle />
        <Sock look={{ color: '#118ab2', accent: '#ffd166', pattern: 'dots', length: 'crew', holes: 0 }} size={110} wiggle />
      </Flex>
    ),
    bg: 'repeating-linear-gradient(45deg, #fff1ea 0 16px, #ffe5ec 16px 32px)',
  },
]

export default function Dashboard() {
  const [q, setQ] = useState('')
  const terms = GLOSSARY.filter((t) => (t.term + t.meaning + (t.where ?? '')).toLowerCase().includes(q.toLowerCase()))

  const columns: TableColumnsType<GlossaryTerm> = [
    { title: 'Term', dataIndex: 'term', width: 170, render: (t: string) => <Text strong>{t}</Text> },
    { title: 'Kind', dataIndex: 'kind', width: 130, render: (k: GlossaryTerm['kind']) => <Tag color={KIND_COLOR[k]}>{k}</Tag>, responsive: ['md'] },
    { title: 'Meaning', dataIndex: 'meaning' },
    {
      title: 'Where',
      dataIndex: 'where',
      width: 230,
      responsive: ['lg'],
      render: (w?: string) => (w ? (w.startsWith('http') ? <a href={w}>{w.replace('https://', '')}</a> : <Text code>{w}</Text>) : null),
    },
  ]

  return (
    <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
      <div className="hero">
        <Title className="hero-title">The Bonkers Lab</Title>
        <Paragraph className="hero-sub">Small, ridiculous web sites built with React, TypeScript 7 and Ant Design. Pick one.</Paragraph>
        <Button ghost icon={<GithubOutlined />} href={REPO_URL}>See the code</Button>
      </div>

      <Layout.Content style={{ maxWidth: 1100, width: '100%', margin: '-56px auto 0', padding: '0 20px' }}>
        <Row gutter={[24, 24]}>
          {SITES.map((s) => (
            <Col xs={24} md={12} key={s.slug}>
              <Card
                hoverable
                className="site-card"
                cover={<div className="preview" style={{ background: s.bg }}>{s.preview}</div>}
                actions={[<a key="open" href={`sites/${s.slug}/`}>Open {s.name} <ArrowRightOutlined /></a>]}
              >
                <Card.Meta
                  title={<Space orientation="vertical" size={0}><span style={{ fontSize: 20 }}>{s.name}</span><Text type="secondary">{s.tagline}</Text></Space>}
                  description={
                    <>
                      <Paragraph style={{ margin: '8px 0' }}>{s.pitch}</Paragraph>
                      <Space size={4} wrap>
                        {s.tags.map((t) => <Tag key={t}>{t}</Tag>)}
                        <Tag color="purple"><Text code style={{ fontSize: 11 }}>sites/{s.slug}/</Text></Tag>
                      </Space>
                    </>
                  }
                />
              </Card>
            </Col>
          ))}

          <Col span={24}>
            <Card
              title={<Space><BookOutlined />Glossary</Space>}
              extra={<Input.Search allowClear placeholder="Find a term" onChange={(e) => setQ(e.target.value)} style={{ width: 220 }} />}
            >
              <Paragraph type="secondary">The names used here, so we both mean the same thing. The same list is in GLOSSARY.md in the repo.</Paragraph>
              <Table rowKey="term" size="middle" columns={columns} dataSource={terms} pagination={false} />
            </Card>
          </Col>
        </Row>
      </Layout.Content>
      <Layout.Footer style={{ textAlign: 'center', background: 'transparent' }}>
        <Text type="secondary">The Bonkers Lab · {SITES.length} sites and counting</Text>
      </Layout.Footer>
    </Layout>
  )
}
