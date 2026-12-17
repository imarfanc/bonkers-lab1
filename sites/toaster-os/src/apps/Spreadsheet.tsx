import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Button, Segmented, Slider } from 'antd'
import { useOs } from '../state'
import { breadById, toastColor } from '../toaster'

type Tool = 'butter' | 'jam' | 'yeast' | 'sprinkles' | 'knife'

const W = 320
const H = 300
const COLS = 'ABCDEFGH'.split('')
const ROWS = 9

const TOOLS: Record<Tool, { label: string; color: string; note: string }> = {
  butter: { label: '🧈 Butter', color: 'rgba(255, 224, 102, 0.42)', note: 'The default formula. =BUTTER()' },
  jam: { label: '🍓 Jam', color: 'rgba(196, 22, 58, 0.5)', note: 'Strawberry. Adds a sticky reference to every cell.' },
  yeast: { label: '🫙 Yeast spread', color: 'rgba(58, 30, 10, 0.62)', note: 'You either love it or you close the window.' },
  sprinkles: { label: '✨ Sprinkles', color: '', note: 'For celebrations and bad decisions.' },
  knife: { label: '🔪 Scrape', color: '', note: 'Undo, but with a knife.' },
}

const SPRINKLE_COLORS = ['#ff5c8a', '#ffd23f', '#3bceac', '#5e60ce', '#ffffff', '#ff924c']

/** The outline of a slice of bread, as a canvas path. */
function slicePath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath()
  ctx.moveTo(30, H - 14)
  ctx.lineTo(30, 110)
  ctx.bezierCurveTo(-4, 100, 4, 18, 80, 22)
  ctx.bezierCurveTo(120, -2, 200, -2, 240, 22)
  ctx.bezierCurveTo(316, 18, 324, 100, 290, 110)
  ctx.lineTo(290, H - 14)
  ctx.quadraticCurveTo(290, H - 4, 280, H - 4)
  ctx.lineTo(40, H - 4)
  ctx.quadraticCurveTo(30, H - 4, 30, H - 14)
  ctx.closePath()
}

export default function Spreadsheet() {
  const { state, dispatch, dialog } = useOs()
  const base = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [tool, setTool] = useState<Tool>('butter')
  const [size, setSize] = useState(18)
  const [coverage, setCoverage] = useState(0)
  const [cell, setCell] = useState('A1')
  const toastDone = state.last?.doneness ?? 66
  const toastBread = breadById(state.last?.bread ?? 'white')

  useEffect(() => {
    const ctx = base.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, W, H)
    slicePath(ctx)
    ctx.fillStyle = toastColor(toastDone, toastBread.base)
    ctx.fill()
    ctx.lineWidth = 12
    ctx.strokeStyle = toastColor(toastDone + 35, toastBread.base)
    ctx.stroke()
    // a few air holes, for texture
    ctx.fillStyle = 'rgba(80, 45, 15, 0.18)'
    for (let i = 0; i < 40; i++) {
      const x = 50 + ((i * 97) % 220)
      const y = 60 + ((i * 53) % 220)
      ctx.beginPath()
      ctx.ellipse(x, y, 2 + (i % 3), 1 + (i % 2), i, 0, Math.PI * 2)
      ctx.fill()
    }
  }, [toastDone, toastBread.base])

  const measure = useCallback(() => {
    const b = base.current?.getContext('2d')
    const l = layer.current?.getContext('2d')
    if (!b || !l) return
    const bd = b.getImageData(0, 0, W, H).data
    const ld = l.getImageData(0, 0, W, H).data
    let bread = 0
    let spread = 0
    for (let i = 3; i < bd.length; i += 16) {
      if (bd[i] > 0) {
        bread++
        if (ld[i] > 25) spread++
      }
    }
    setCoverage(bread ? Math.round((spread / bread) * 100) : 0)
  }, [])

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }

  const paint = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = layer.current?.getContext('2d')
    if (!ctx) return
    ctx.save()
    slicePath(ctx)
    ctx.clip()
    if (tool === 'sprinkles') {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = SPRINKLE_COLORS[Math.floor(Math.random() * SPRINKLE_COLORS.length)]
        const a = Math.random() * Math.PI * 2
        const d = Math.random() * size
        ctx.save()
        ctx.translate(to.x + Math.cos(a) * d, to.y + Math.sin(a) * d)
        ctx.rotate(Math.random() * Math.PI)
        ctx.fillRect(-3, -1, 6, 2.4)
        ctx.restore()
      }
    } else {
      ctx.globalCompositeOperation = tool === 'knife' ? 'destination-out' : 'source-over'
      ctx.strokeStyle = tool === 'knife' ? 'rgba(0,0,0,1)' : TOOLS[tool].color
      ctx.lineWidth = size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
    }
    ctx.restore()
  }

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = point(e)
    last.current = p
    paint(p, { x: p.x + 0.1, y: p.y })
  }
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = point(e)
    setCell(`${COLS[Math.min(COLS.length - 1, Math.max(0, Math.floor((p.x / W) * COLS.length)))]}${Math.min(ROWS, Math.max(1, Math.floor((p.y / H) * ROWS) + 1))}`)
    if (!last.current) return
    paint(last.current, p)
    last.current = p
  }
  const up = () => {
    if (!last.current) return
    last.current = null
    measure()
  }

  const clear = () => {
    layer.current?.getContext('2d')?.clearRect(0, 0, W, H)
    setCoverage(0)
  }

  const save = () => {
    const n = state.files.filter((f) => f.name.endsWith('.sheet')).length + 1
    const verdict = coverage > 92 ? 'Edge to edge. A professional. The crust is jealous.' : coverage > 60 ? 'Generous. Respectful. Correct.' : coverage > 25 ? 'Patchy. Some cells are dry. Someone will notice.' : 'Is there anything on this? Asking for the toast.'
    dispatch({
      type: 'addFile',
      file: { id: `sheet-${Date.now()}`, name: `spread_${String(n).padStart(2, '0')}.sheet`, folder: 'toasted', size: 10 + Math.round(coverage / 4), icon: '🧈',
        content: `SPREADSHEET EXPORT\n==================\nCoverage: ${coverage}%\nFormula: =SPREAD(${tool.toUpperCase()}, A1:H9)\n\n${verdict}` },
    })
    dialog({ icon: '💾', title: 'Spreadsheet saved', text: `Saved to C:\\TOASTED with ${coverage}% coverage. ${verdict}` })
  }

  return (
    <div className="spread">
      <div className="formula-bar">
        <span className="cell-ref">{cell}</span>
        <code>=SPREAD({tool.toUpperCase()}, {size}mm) · coverage {coverage}%</code>
      </div>
      <Segmented
        size="small"
        value={tool}
        onChange={(v) => setTool(v as Tool)}
        options={(Object.keys(TOOLS) as Tool[]).map((t) => ({ value: t, label: TOOLS[t].label }))}
        className="spread-tools"
      />
      <div className="sheet">
        <div className="sheet-corner" />
        <div className="sheet-cols">{COLS.map((c) => <span key={c}>{c}</span>)}</div>
        <div className="sheet-rows">{Array.from({ length: ROWS }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
        <div className="sheet-canvas">
          <canvas ref={base} width={W} height={H} />
          <canvas ref={layer} width={W} height={H} className="paint" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
          <div className="sheet-grid" aria-hidden />
        </div>
      </div>
      <div className="spread-foot">
        <span>Knife width</span>
        <Slider min={6} max={44} value={size} onChange={setSize} style={{ flex: 1, minWidth: 90 }} />
        <Button size="small" onClick={clear}>Eat it</Button>
        <Button size="small" type="primary" onClick={save}>Save .sheet</Button>
      </div>
      <small className="muted">{TOOLS[tool].note} The slice is your latest toast{state.last ? ` (#${state.last.n})` : ' (a sample slice until you make one)'}.</small>
    </div>
  )
}
