import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { DASHBOARDS, SITES, dashboardHref, siteHref, type SiteEntry } from '../../../shared/sites'
import DashboardSwitcher from '../../../shared/DashboardSwitcher'

const GLOSSARY_HREF = `${dashboardHref('dashboard', 'classic')}#glossary`
const PROMPT = 'guest@bonkers-lab1:~$'

const THEMES = {
  green: { fg: '#39ff7a', dim: '#1f9e4b', bg: '#020a04' },
  amber: { fg: '#ffb000', dim: '#a86f00', bg: '#0c0700' },
  ice: { fg: '#7dd3fc', dim: '#3b82a6', bg: '#01070d' },
} as const
type ThemeName = keyof typeof THEMES

interface Line {
  id: number
  node: ReactNode
  kind?: 'cmd' | 'err' | 'dim' | 'ok'
}

const COMMANDS: { name: string; usage: string; help: string }[] = [
  { name: 'help', usage: 'help', help: 'show this list' },
  { name: 'ls', usage: 'ls [-l]', help: 'list every site in the lab' },
  { name: 'open', usage: 'open <slug|number>', help: 'go to a site' },
  { name: 'cat', usage: 'cat <slug|number>', help: 'read what a site is about' },
  { name: 'lucky', usage: 'lucky', help: 'open a random site' },
  { name: 'dashboards', usage: 'dashboards', help: 'other versions of this page' },
  { name: 'glossary', usage: 'glossary', help: 'open the glossary' },
  { name: 'history', usage: 'history', help: 'commands you typed' },
  { name: 'theme', usage: 'theme green|amber|ice', help: 'change the phosphor' },
  { name: 'whoami', usage: 'whoami', help: 'existential check' },
  { name: 'date', usage: 'date', help: 'what time it is, roughly' },
  { name: 'echo', usage: 'echo <text>', help: 'say it back' },
  { name: 'clear', usage: 'clear', help: 'wipe the screen (or Ctrl+L)' },
]
// Not in help on purpose. Finding them is the fun part.
const SECRET = ['sudo', 'rm', 'coffee', 'exit', 'hello', 'make']
const ALL_COMMANDS = [...COMMANDS.map((c) => c.name), ...SECRET]

const BOOT: { text: string; delay: number; kind?: Line['kind'] }[] = [
  { text: 'BONKERS BIOS v0.12 (c) The Bonkers Lab', delay: 120 },
  { text: 'Checking memory ......... 16 MB of nonsense OK', delay: 260, kind: 'dim' },
  { text: 'Detecting rubber ducks ... 1 found, debugging enabled', delay: 260, kind: 'dim' },
  { text: `[  OK  ] Mounted /sites (${SITES.length} sites)`, delay: 240, kind: 'ok' },
  { text: `[  OK  ] Started dashboards (${DASHBOARDS.length} versions)`, delay: 200, kind: 'ok' },
  { text: '[  OK  ] Reached target: Mild Chaos', delay: 220, kind: 'ok' },
  { text: '[ WARN ] Coffee level low. See `coffee`.', delay: 260 },
  { text: '', delay: 150 },
  { text: 'Welcome to BonkersOS 12.0 LTS (Long Term Silliness)', delay: 120 },
  { text: 'Type `help` to see commands, `ls` to list sites, `open <name>` to go.', delay: 60, kind: 'dim' },
  { text: '', delay: 0 },
]

function findSite(arg: string): SiteEntry | undefined {
  const q = arg.trim().toLowerCase()
  if (!q) return undefined
  const num = Number(q.replace(/^#/, ''))
  return (
    SITES.find((s) => s.slug === q) ??
    (Number.isInteger(num) ? SITES.find((s) => s.number === num) : undefined) ??
    SITES.find((s) => s.name.toLowerCase() === q) ??
    (() => {
      const starts = SITES.filter((s) => s.slug.startsWith(q) || s.name.toLowerCase().startsWith(q))
      return starts.length === 1 ? starts[0] : undefined
    })()
  )
}

function commonPrefix(words: string[]): string {
  if (words.length === 0) return ''
  let p = words[0]
  for (const w of words) while (!w.startsWith(p)) p = p.slice(0, -1)
  return p
}

const Swatch = ({ s }: { s: SiteEntry }) => (
  <span className="swatch" aria-hidden="true">
    <i style={{ background: s.colors[0] }} />
    <i style={{ background: s.colors[1] }} />
  </span>
)

export default function App() {
  const [bootStep, setBootStep] = useState(0)
  const [showBoot, setShowBoot] = useState(true)
  const [lines, setLines] = useState<Line[]>([])
  const [value, setValue] = useState('')
  const [caret, setCaret] = useState(0)
  const [history, setHistory] = useState<string[]>([])
  const [histPos, setHistPos] = useState<number | null>(null)
  const [theme, setTheme] = useState<ThemeName>('green')
  const [busy, setBusy] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)
  const timers = useRef<number[]>([])

  const booted = bootStep >= BOOT.length

  // Boot sequence, one line at a time. Any key skips it.
  useEffect(() => {
    if (booted) return
    const t = window.setTimeout(() => setBootStep((s) => s + 1), BOOT[bootStep].delay)
    return () => window.clearTimeout(t)
  }, [bootStep, booted])

  useEffect(() => {
    if (booted) return
    const skip = () => setBootStep(BOOT.length)
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => {
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [booted])

  useEffect(() => {
    if (booted) inputRef.current?.focus({ preventScroll: true })
  }, [booted])

  // Keep the newest line in view.
  useEffect(() => {
    const el = screenRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines, bootStep, value])

  // Timers from commands that print over time, and from navigation.
  useEffect(() => {
    const list = timers.current
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setBusy(false)
    }
    window.addEventListener('pageshow', onShow)
    return () => {
      list.forEach((t) => window.clearTimeout(t))
      window.removeEventListener('pageshow', onShow)
    }
  }, [])

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const print = (...nodes: (ReactNode | { node: ReactNode; kind: Line['kind'] })[]) => {
    setLines((prev) => [
      ...prev,
      ...nodes.map((n) =>
        n && typeof n === 'object' && 'kind' in n && 'node' in n
          ? { id: nextId.current++, node: n.node, kind: n.kind }
          : { id: nextId.current++, node: n as ReactNode },
      ),
    ])
  }
  const err = (text: string) => print({ node: text, kind: 'err' })
  const dim = (node: ReactNode) => print({ node, kind: 'dim' })
  const ok = (node: ReactNode) => print({ node, kind: 'ok' })

  const go = (href: string, label: string) => {
    ok(`Opening ${label} …`)
    setBusy(true)
    later(450, () => {
      window.location.href = href
    })
  }

  const siteLink = (s: SiteEntry, text?: string) => (
    <a href={siteHref('dashboard', s.slug)} className="site-link" style={{ '--c1': s.colors[1] } as CSSProperties}>
      {text ?? s.slug}
    </a>
  )

  const listSites = (long: boolean) => {
    print(
      <div className="ls">
        {SITES.map((s) => (
          <div className="ls-row" key={s.slug}>
            <span className="ls-num">{String(s.number).padStart(2, '0')}</span>
            <Swatch s={s} />
            <span className="ls-emoji">{s.emoji}</span>
            <span className="ls-slug">{siteLink(s)}/</span>
            <span className="ls-tag">{s.tagline}</span>
            {long && <span className="ls-tags">[{s.tags.join(', ')}]</span>}
          </div>
        ))}
      </div>,
    )
    dim(`${SITES.length} sites. Click one, or type: open <slug|number>`)
  }

  const run = (raw: string) => {
    const cmd = raw.trim()
    print({ node: <><span className="p">{PROMPT}</span> {raw}</>, kind: 'cmd' })
    if (!cmd) return
    setHistory((h) => (h[h.length - 1] === cmd ? h : [...h, cmd]))
    const [first, ...args] = cmd.split(/\s+/)
    const name = first.toLowerCase()
    const arg = args.join(' ')

    switch (name) {
      case 'help':
        print(
          <div className="help">
            {COMMANDS.map((c) => (
              <div key={c.name}><span className="help-u">{c.usage}</span><span className="help-h">{c.help}</span></div>
            ))}
          </div>,
        )
        dim('Tab completes commands and site names. ↑ ↓ walk through history.')
        return
      case 'ls':
      case 'dir':
        listSites(args.includes('-l') || args.includes('-la'))
        return
      case 'open':
      case 'cd':
      case 'play': {
        if (!arg) return err(`${name}: which one? Try: ${name} ${SITES[0]?.slug ?? 'something'}`)
        const s = findSite(arg)
        if (!s) return err(`${name}: ${arg}: no such site. Type ls to see them all.`)
        return go(siteHref('dashboard', s.slug), `${s.emoji} ${s.name}`)
      }
      case 'cat':
      case 'less':
      case 'more': {
        if (!arg) return err('cat: give me a slug or a number')
        const s = findSite(arg)
        if (!s) return err(`cat: ${arg}: no such file or site`)
        print(
          <div className="cat" style={{ '--c0': s.colors[0], '--c1': s.colors[1] } as CSSProperties}>
            <div className="cat-head">
              <Swatch s={s} /> {s.emoji} <b>{s.name}</b> <span className="dim">#{s.number} · sites/{s.slug}/</span>
            </div>
            <div className="cat-tagline"># {s.tagline}</div>
            <p>{s.pitch}</p>
            <div className="dim">tags: {s.tags.join(' · ')}</div>
            <div>→ {siteLink(s, `open ${s.slug}`)}</div>
          </div>,
        )
        return
      }
      case 'lucky':
      case 'random': {
        const s = SITES[Math.floor(Math.random() * SITES.length)]
        if (!s) return err('lucky: the lab is empty')
        return go(siteHref('dashboard', s.slug), `${s.emoji} ${s.name} (the dice chose)`)
      }
      case 'dashboards':
        print(
          <div className="help">
            {DASHBOARDS.map((d) => (
              <div key={d.slug}>
                <span className="help-u">
                  <a href={dashboardHref('dashboard', d.slug)}>{d.name.toLowerCase()}</a>
                  {d.slug === 'terminal' ? ' *' : ''}
                </span>
                <span className="help-h">{d.description}</span>
              </div>
            ))}
          </div>,
        )
        dim('* you are here')
        return
      case 'glossary':
      case 'man':
        return go(GLOSSARY_HREF, 'the glossary on the Classic dashboard')
      case 'history':
        if (history.length === 0) return dim('(no history yet)')
        print(<div className="help">{history.map((h, i) => <div key={i}><span className="help-u">{String(i + 1).padStart(4)}</span><span>{h}</span></div>)}</div>)
        return
      case 'theme': {
        const t = args[0]?.toLowerCase()
        if (t && t in THEMES) {
          setTheme(t as ThemeName)
          return ok(`Phosphor set to ${t}.`)
        }
        return err(`theme: pick one of ${Object.keys(THEMES).join(', ')}`)
      }
      case 'clear':
      case 'cls':
        setShowBoot(false)
        setLines([])
        return
      case 'whoami':
        return print('guest. Everyone is a guest here. Even the toaster.')
      case 'date':
        return print(`${new Date().toString()} (give or take a paradox)`)
      case 'echo':
        return print(arg || '…')
      case 'pwd':
        return print('/home/guest/the-bonkers-lab')
      case 'hello':
      case 'hi':
        return print('Hello! Type ls to see what is in the lab.')
      case 'make':
        return print(args[0] === 'coffee' ? 'make: did you mean `coffee`?' : "make: *** No rule to make target 'sense'. Stop.")
      case 'exit':
      case 'logout':
      case 'quit':
        return print('There is no exit. Only more sites. (The switcher at the bottom is a way out.)')
      case 'sudo':
        print({ node: '[sudo] password for guest: ********', kind: 'dim' })
        later(700, () => err('guest is not in the sudoers file. This incident will be reported'))
        later(1300, () => err('…to the Ministry of Unnecessary Paperwork, in triplicate.'))
        return
      case 'rm': {
        if (!/-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r/.test(arg) || !args.includes('/')) {
          return err(`rm: cannot remove '${arg || '?'}': files here are load-bearing`)
        }
        setBusy(true)
        SITES.slice(0, 6).forEach((s, i) => later(180 * (i + 1), () => dim(`removing /sites/${s.slug} …`)))
        later(180 * 7, () => err('removing /reality …'))
        later(180 * 7 + 900, () => {
          ok('Just kidding. Nothing was deleted. Everything is fine. The sites are fine.')
          setBusy(false)
        })
        return
      }
      case 'coffee':
      case 'brew':
        print(
          <pre className="art">{`      ( (
       ) )
    .______.
    |      |]
    \\      /
     \`----'`}</pre>,
        )
        later(600, () => dim('Brewing … ███████████ 100%'))
        later(1200, () => ok('Coffee is ready. It is in the cloud. Not in your cup. Sorry.'))
        return
      default: {
        const guess = findSite(cmd)
        if (guess) return dim(<>command not found: {first}. Did you mean <b>open {guess.slug}</b>?</>)
        return err(`command not found: ${first}. Type help.`)
      }
    }
  }

  const complete = () => {
    const before = value.slice(0, caret)
    const after = value.slice(caret)
    const parts = before.split(/\s+/)
    const word = parts[parts.length - 1] ?? ''
    const isArg = parts.length > 1
    const head = parts[0]?.toLowerCase() ?? ''
    let pool: string[]
    if (!isArg) pool = ALL_COMMANDS
    else if (head === 'theme') pool = Object.keys(THEMES)
    else pool = SITES.map((s) => s.slug)
    const matches = pool.filter((p) => p.startsWith(word.toLowerCase()))
    if (matches.length === 0) return
    const fill = matches.length === 1 ? `${matches[0]} ` : commonPrefix(matches)
    if (matches.length > 1 && fill.length <= word.length) {
      print({ node: <><span className="p">{PROMPT}</span> {value}</>, kind: 'cmd' })
      dim(matches.join('   '))
      return
    }
    const nextBefore = before.slice(0, before.length - word.length) + fill
    setValue(nextBefore + after)
    setCaret(nextBefore.length)
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(nextBefore.length, nextBefore.length))
  }

  const recall = (pos: number | null) => {
    setHistPos(pos)
    const v = pos === null ? '' : history[pos] ?? ''
    setValue(v)
    setCaret(v.length)
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(v.length, v.length))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (busy) return
      run(value)
      setValue('')
      setCaret(0)
      setHistPos(null)
    } else if (e.key === 'Tab') {
      e.preventDefault()
      complete()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (history.length === 0) return
      recall(histPos === null ? history.length - 1 : Math.max(0, histPos - 1))
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histPos === null) return
      recall(histPos + 1 >= history.length ? null : histPos + 1)
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault()
      setShowBoot(false)
      setLines([])
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      if (window.getSelection()?.toString()) return // let copy work
      e.preventDefault()
      print({ node: <><span className="p">{PROMPT}</span> {value}^C</>, kind: 'cmd' })
      setValue('')
      setCaret(0)
    }
  }

  const syncCaret = () => setCaret(inputRef.current?.selectionStart ?? value.length)

  const focusInput = () => {
    if (window.getSelection()?.toString()) return
    inputRef.current?.focus({ preventScroll: true })
  }

  const quick = (cmd: string) => {
    if (busy || !booted) return
    run(cmd)
    // Only refocus where there is a real keyboard, so phones don't pop one up.
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true })
  }

  const t = THEMES[theme]
  const vars = { '--fg': t.fg, '--dim': t.dim, '--bg': t.bg } as CSSProperties
  const atCaret = value[caret] ?? ' '

  return (
    <div className="crt" style={vars}>
      <div className="screen" ref={screenRef} onClick={focusInput}>
        <div className="title-bar">
          <span>bonkers-lab1 — tty1 — {SITES.length} sites mounted</span>
          <span><a href={GLOSSARY_HREF} onClick={(e) => e.stopPropagation()}>glossary</a></span>
        </div>
        <div className="out" role="log" aria-live="polite">
          {showBoot &&
            BOOT.slice(0, bootStep).map((b, i) => (
              <div key={`b${i}`} className={`line ${b.kind ?? ''}`}>{b.text || '\u00a0'}</div>
            ))}
          {lines.map((l) => (
            <div key={l.id} className={`line ${l.kind ?? ''}`}>{l.node}</div>
          ))}
        </div>

        {booted && (
          <label className={`prompt${busy ? ' busy' : ''}`}>
            <span className="p">{PROMPT}</span>{' '}
            <span className="typed" aria-hidden="true">
              {value.slice(0, caret)}
              <span className="cursor">{atCaret === ' ' ? '\u00a0' : atCaret}</span>
              {value.slice(caret + 1)}
            </span>
            <input
              ref={inputRef}
              className="real-input"
              aria-label="Command"
              value={value}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              onChange={(e) => {
                setValue(e.target.value)
                setCaret(e.target.selectionStart ?? e.target.value.length)
              }}
              onKeyDown={onKeyDown}
              onKeyUp={syncCaret}
              onSelect={syncCaret}
              onClick={syncCaret}
            />
          </label>
        )}
      </div>

      <div className="quick" aria-label="Quick commands">
        {['help', 'ls', 'lucky', 'dashboards', 'glossary', 'clear'].map((c) => (
          <button key={c} type="button" onClick={() => quick(c)} disabled={!booted || busy}>{c}</button>
        ))}
      </div>

      <DashboardSwitcher from="dashboard" current="terminal" />
    </div>
  )
}
