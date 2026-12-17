import { useState, type CSSProperties } from 'react'
import { App, Avatar, Button, Descriptions, Drawer, Tag } from 'antd'
import { ORG, type OrgNode } from './data'
import { PageTitle } from './ui'

const GROWLS = ['A polite growl has been delivered.', 'Growl sent. They growled back, warmly.', 'Your growl was received and filed under "affectionate".']

function findPath(node: OrgNode, id: string, trail: OrgNode[] = []): OrgNode[] | null {
  const here = [...trail, node]
  if (node.id === id) return here
  for (const c of node.children ?? []) {
    const found = findPath(c, id, here)
    if (found) return found
  }
  return null
}

function NodeCard({ node, onOpen }: { node: OrgNode; onOpen: (n: OrgNode) => void }) {
  return (
    <button className={`dh-org-node ${node.id === 'me' ? 'me' : ''}`} style={{ '--c': node.color } as CSSProperties} onClick={() => onOpen(node)}>
      <span className="dh-org-emoji">{node.emoji}</span>
      <span className="dh-org-name">{node.name}</span>
      <span className="dh-org-title">{node.title}</span>
      {node.id === 'me' && <span className="dh-org-you">you are here</span>}
    </button>
  )
}

function Branch({ node, onOpen }: { node: OrgNode; onOpen: (n: OrgNode) => void }) {
  return (
    <li>
      <NodeCard node={node} onOpen={onOpen} />
      {node.children && node.children.length > 0 && (
        <ul>
          {node.children.map((c) => (
            <Branch key={c.id} node={c} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function OrgChart() {
  const { message } = App.useApp()
  const [open, setOpen] = useState<OrgNode | null>(null)
  const [growls, setGrowls] = useState(0)
  const chain = open ? (findPath(ORG, open.id) ?? []) : []
  const boss = chain.length > 1 ? chain[chain.length - 2] : null

  return (
    <div className="dh-stack">
      <PageTitle kicker="People" title="Org Chart">
        Who reports to whom, by order of wingspan. Click anyone to see their profile or send them a polite growl.
      </PageTitle>
      <div className="dh-org-scroll">
        <ul className="dh-org">
          <Branch node={ORG} onOpen={setOpen} />
        </ul>
      </div>
      <Drawer open={open !== null} onClose={() => setOpen(null)} title={open?.name} size={380} destroyOnHidden className="dh-drawer">
        {open && (
          <div className="dh-profile">
            <Avatar size={84} style={{ background: open.color, fontSize: 44 }}>
              {open.emoji}
            </Avatar>
            <h2>{open.name}</h2>
            <Tag color="volcano">{open.title}</Tag>
            <Descriptions
              column={1}
              size="small"
              style={{ marginTop: 16 }}
              items={[
                { key: 'boss', label: 'Reports to', children: boss ? boss.name : 'Nobody. Possibly the mountain.' },
                { key: 'team', label: 'Direct reports', children: open.children?.length ?? 0 },
                { key: 'fact', label: 'Fun fact', children: open.fact },
                { key: 'temp', label: 'Desk temperature', children: `${300 + ((open.name.length * 37) % 400)}°C` },
              ]}
            />
            <Button
              type="primary"
              block
              style={{ marginTop: 16 }}
              onClick={() => {
                message.success(GROWLS[growls % GROWLS.length])
                setGrowls((g) => g + 1)
              }}
            >
              Send a polite growl
            </Button>
          </div>
        )}
      </Drawer>
    </div>
  )
}
