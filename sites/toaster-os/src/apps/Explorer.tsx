import { useState } from 'react'
import { Button, Progress, Tooltip } from 'antd'
import { TRAY_CAPACITY, useOs } from '../state'
import { FOLDERS, type FolderId } from '../toaster'

export default function Explorer({ onShake }: { onShake: () => void }) {
  const { state, dispatch, open, dialog } = useOs()
  const [folder, setFolder] = useState<FolderId>('tray')
  const [sel, setSel] = useState<string | null>(null)
  const [view, setView] = useState<'icons' | 'list'>('icons')

  const here = FOLDERS.find((f) => f.id === folder) ?? FOLDERS[0]
  const files = state.files.filter((f) => f.folder === folder)
  const selected = files.find((f) => f.id === sel) ?? null
  const used = files.reduce((n, f) => n + f.size, 0)
  const trayPct = Math.min(100, Math.round((state.crumbs / TRAY_CAPACITY) * 100))

  const openFile = (id: string) => open('pad', { fileId: id })

  const del = () => {
    if (!selected) return
    if (selected.locked) {
      dialog({ icon: '⛔', title: 'Access Denied', text: `${selected.name} is a system crumb. Deleting it could cause the toaster to become a box. Please do not.` })
      return
    }
    const permanent = selected.folder === 'compost'
    dispatch({ type: 'deleteFile', id: selected.id })
    setSel(null)
    if (permanent) dialog({ icon: '🪱', title: 'Composted', text: `${selected.name} has returned to the earth. A worm says thank you.` })
  }

  const emptyTray = () => {
    const freed = state.crumbs
    onShake()
    dispatch({ type: 'emptyTray' })
    dialog({
      icon: '🗑️',
      title: 'Crumb Tray Emptied',
      text: freed > 0
        ? `You turned the toaster upside down over the sink and shook it. ${freed} crumbs freed. One crumb remains. One crumb always remains.`
        : 'The crumb tray is already empty. You shook an empty toaster at the sink. The sink is concerned.',
    })
  }

  return (
    <div className="explorer">
      <div className="ex-toolbar">
        <Button size="small" disabled={!selected} onClick={() => selected && openFile(selected.id)}>Open</Button>
        <Button size="small" disabled={!selected} onClick={del}>{folder === 'compost' ? 'Compost forever' : 'Delete'}</Button>
        {folder === 'compost' && <Button size="small" disabled={!selected} onClick={() => { if (selected) { dispatch({ type: 'restoreFile', id: selected.id }); setSel(null) } }}>Restore</Button>}
        <Button size="small" onClick={emptyTray}>🫗 Empty Crumb Tray</Button>
        <span className="ex-spacer" />
        <Button size="small" type={view === 'icons' ? 'primary' : 'default'} onClick={() => setView('icons')}>▦</Button>
        <Button size="small" type={view === 'list' ? 'primary' : 'default'} onClick={() => setView('list')}>☰</Button>
      </div>
      <div className="ex-path"><span>Address</span><code>{here.path}</code></div>
      <div className="ex-main">
        <nav className="ex-tree" aria-label="Folders">
          <div className="ex-root">🍞 My Toaster</div>
          {FOLDERS.map((f) => (
            <button key={f.id} className={f.id === folder ? 'sel' : ''} onClick={() => { setFolder(f.id); setSel(null) }}>
              {f.icon} {f.name} <small>{state.files.filter((x) => x.folder === f.id).length}</small>
            </button>
          ))}
        </nav>
        <div className={`ex-files ${view}`} onClick={(e) => e.target === e.currentTarget && setSel(null)}>
          {files.length === 0 && <p className="ex-empty">{folder === 'toasted' ? 'Nothing toasted yet. The Toast-o-meter is right there.' : 'This folder is empty. Even of crumbs. Suspicious.'}</p>}
          {files.map((f) => (
            <button
              key={f.id}
              className={`ex-file ${sel === f.id ? 'sel' : ''}`}
              onClick={(e) => { setSel(f.id); if (e.detail === 2 || window.matchMedia('(pointer: coarse)').matches) openFile(f.id) }}
              title={f.name}
            >
              <span className="ex-icon">{f.icon}{f.locked && <i>🔒</i>}</span>
              <span className="ex-name">{f.name}</span>
              {view === 'list' && <span className="ex-size">{f.size} crumbs</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="ex-status">
        <span>{files.length} object(s) · {used} crumbs</span>
        <Tooltip title={`${state.crumbs} of ${TRAY_CAPACITY} crumbs. It is always nearly full.`}>
          <span className="ex-tray">Crumb tray <Progress percent={trayPct} size="small" showInfo={false} strokeColor={trayPct > 90 ? '#c62828' : '#b5651d'} style={{ width: 90, margin: 0 }} /> {trayPct}%</span>
        </Tooltip>
      </div>
    </div>
  )
}
