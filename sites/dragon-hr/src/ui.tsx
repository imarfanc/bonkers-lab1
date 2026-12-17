import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Verdict } from './rulings'

/** Briefly sets a flag so a card can play its "scorched on submit" animation. */
export function useScorch(ms = 1100): [boolean, () => void] {
  const [on, setOn] = useState(false)
  const timer = useRef<number | null>(null)
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )
  const fire = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    setOn(false)
    // next frame, so the animation restarts even on a quick second submit
    window.requestAnimationFrame(() => setOn(true))
    timer.current = window.setTimeout(() => setOn(false), ms)
  }, [ms])
  return [on, fire]
}

export function PageTitle({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="dh-pagetitle">
      <div className="dh-kicker">{kicker}</div>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  )
}

export function Stamp({ text, verdict, big = false }: { text: string; verdict: Verdict; big?: boolean }) {
  return <div className={`dh-stamp dh-stamp-${verdict} ${big ? 'big' : ''}`}>{text}</div>
}

export function Scorchable({ scorching, children, className = '' }: { scorching: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={`dh-scorchable ${scorching ? 'scorching' : ''} ${className}`}>
      {children}
      {scorching && (
        <div className="dh-flames" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} style={{ left: `${6 + i * 11}%`, animationDelay: `${(i % 3) * 0.08}s` }} />
          ))}
        </div>
      )}
    </div>
  )
}
