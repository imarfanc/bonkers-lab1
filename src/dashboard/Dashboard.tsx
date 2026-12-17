import { useMemo, useState, type ReactNode } from 'react'
import { Button, Card, Col, Flex, Input, Layout, Row, Space, Table, Tag, Typography, type TableColumnsType } from 'antd'
import { ArrowRightOutlined, BookOutlined, GithubOutlined } from '@ant-design/icons'
import { GLOSSARY, REPO_URL, type GlossaryTerm } from '../../shared/glossary'
import { DASHBOARDS, SITES, dashboardHref, siteHref, type SiteEntry } from '../../shared/sites'
import DashboardSwitcher from '../../shared/DashboardSwitcher'
import Sock from '../../sites/sole-mates/src/Sock'

const { Title, Text, Paragraph } = Typography

const KIND_COLOR: Record<GlossaryTerm['kind'], string> = {
  Structure: 'purple',
  Site: 'magenta',
  Publishing: 'blue',
  'Dashboard version': 'cyan',
  'Inside a site': 'gold',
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

// Special previews for the first two sites; every other site gets its emoji on its own colors.
function Preview({ site }: { site: SiteEntry }): ReactNode {
  if (site.slug === 'pocket-universe') return <Starfield />
  if (site.slug === 'sole-mates')
    return (
      <Flex justify="center" align="end" gap={0} style={{ height: '100%', paddingTop: 18 }}>
        <Sock look={{ color: '#ef476f', accent: '#ffffff', pattern: 'stripes', length: 'crew', holes: 1 }} size={110} flip wiggle />
        <Sock look={{ color: '#118ab2', accent: '#ffd166', pattern: 'dots', length: 'crew', holes: 0 }} size={110} wiggle />
      </Flex>
    )
  return <div className="emoji-preview"><span>{site.emoji}</span></div>
}

const previewBg = (s: SiteEntry) =>
  s.slug === 'sole-mates'
    ? 'repeating-linear-gradient(45deg, #fff1ea 0 16px, #ffe5ec 16px 32px)'
    : `radial-gradient(circle at 30% 30%, ${s.colors[1]}, ${s.colors[0]} 75%)`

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
        <Paragraph className="hero-sub">{SITES.length} small, ridiculous web sites built with React, TypeScript 7 and Ant Design. Pick one.</Paragraph>
        <Button ghost icon={<GithubOutlined />} href={REPO_URL}>See the code</Button>
      </div>

      <Layout.Content style={{ maxWidth: 1100, width: '100%', margin: '-56px auto 0', padding: '0 20px' }}>
        <Row gutter={[24, 24]}>
          {SITES.map((s) => (
            <Col xs={24} md={12} lg={8} key={s.slug}>
              <Card
                hoverable
                className="site-card"
                cover={<div className="preview" style={{ background: previewBg(s) }}><Preview site={s} /></div>}
                actions={[<a key="open" href={siteHref('root', s.slug)}>Open {s.name} <ArrowRightOutlined /></a>]}
              >
                <Card.Meta
                  title={<Space orientation="vertical" size={0}><span style={{ fontSize: 20 }}>{s.number}. {s.name}</span><Text type="secondary">{s.tagline}</Text></Space>}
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
            <Card title="Dashboard versions">
              <Paragraph type="secondary">This page is the Classic dashboard. The same sites, five other ways. The bar at the bottom of every version switches between them.</Paragraph>
              <Row gutter={[12, 12]}>
                {DASHBOARDS.filter((d) => d.slug !== 'classic').map((d) => (
                  <Col xs={24} sm={12} md={8} lg={8} xl={4} key={d.slug} flex="1">
                    <Card size="small" hoverable onClick={() => (window.location.href = dashboardHref('root', d.slug))}>
                      <a href={dashboardHref('root', d.slug)}><Text strong>{d.name}</Text></a>
                      <Paragraph type="secondary" style={{ margin: '4px 0 0', fontSize: 13 }}>{d.description}</Paragraph>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          </Col>

          <Col span={24} id="glossary">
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
      <Layout.Footer style={{ textAlign: 'center', background: 'transparent', paddingBottom: 80 }}>
        <Text type="secondary">The Bonkers Lab · {SITES.length} sites and counting</Text>
      </Layout.Footer>
      <DashboardSwitcher from="root" current="classic" />
    </Layout>
  )
}
