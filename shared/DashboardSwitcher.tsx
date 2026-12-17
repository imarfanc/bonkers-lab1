import { DASHBOARDS, dashboardHref, type From } from './sites'

// A small floating bar on every dashboard version that links to the others.
// Plain HTML and inline styles, so it looks the same on every version.
export default function DashboardSwitcher({ from, current }: { from: From; current: string }) {
  return (
    <nav
      aria-label="Dashboard versions"
      style={{
        position: 'fixed', bottom: 14, left: '50%', transform: 'translateX(-50%)', zIndex: 1000,
        display: 'flex', gap: 4, padding: 5, borderRadius: 999, flexWrap: 'wrap', justifyContent: 'center',
        background: 'rgba(20,20,28,0.82)', backdropFilter: 'blur(8px)', boxShadow: '0 6px 24px rgba(0,0,0,0.3)',
        font: '600 12px/1 system-ui, sans-serif', maxWidth: 'calc(100vw - 20px)',
      }}
    >
      <span style={{ color: '#a1a1aa', padding: '7px 8px' }}>Dashboard</span>
      {DASHBOARDS.map((d) => (
        <a
          key={d.slug}
          href={dashboardHref(from, d.slug)}
          title={d.description}
          aria-current={d.slug === current ? 'page' : undefined}
          style={{
            padding: '7px 11px', borderRadius: 999, textDecoration: 'none',
            color: d.slug === current ? '#111' : '#f4f4f5', background: d.slug === current ? '#fde047' : 'transparent',
          }}
        >
          {d.name}
        </a>
      ))}
    </nav>
  )
}
