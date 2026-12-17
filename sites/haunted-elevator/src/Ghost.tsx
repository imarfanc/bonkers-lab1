const HATS = new Set(['👒', '🧢', '🎀', '🧣'])

interface Props {
  hue: number
  accessory: string
  headless?: boolean
  patience: number
  size?: number
  className?: string
}

/** A ghost drawn in SVG. Its face gets crosser as its patience runs out. */
export default function GhostSprite({ hue, accessory, headless = false, patience, size = 56, className = '' }: Props) {
  const mood = patience > 0.6 ? 'calm' : patience > 0.3 ? 'cross' : 'furious'
  const body = `hsl(${hue} ${mood === 'furious' ? 55 : 70}% ${mood === 'furious' ? 80 : 88}%)`
  const shade = `hsl(${hue} 40% 62%)`
  const hat = HATS.has(accessory)
  const top = headless
    ? 'M12 46 Q12 24 22 22 L42 22 Q52 24 52 46'
    : 'M12 46 Q12 10 32 10 Q52 10 52 46'
  const d = `${top} L52 64 Q47 58 42 64 Q37 70 32 64 Q27 58 22 64 Q17 70 12 64 Z`
  return (
    <svg className={`ghost ghost-${mood} ${className}`} viewBox="0 0 64 74" width={size} height={size * (74 / 64)} aria-hidden="true">
      <path d={d} fill={body} stroke={shade} strokeWidth="1.5" />
      {headless ? (
        <ellipse cx="32" cy="22" rx="10" ry="2.6" fill={shade} />
      ) : (
        <g>
          {mood === 'calm' && (
            <>
              <ellipse cx="25" cy="32" rx="3.4" ry="4.6" fill="#1a1d17" />
              <ellipse cx="39" cy="32" rx="3.4" ry="4.6" fill="#1a1d17" />
              <path d="M27 43 Q32 47 37 43" stroke="#1a1d17" strokeWidth="2" fill="none" strokeLinecap="round" />
            </>
          )}
          {mood === 'cross' && (
            <>
              <path d="M20 26 L29 29" stroke="#1a1d17" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M44 26 L35 29" stroke="#1a1d17" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="25" cy="33" rx="3" ry="3.4" fill="#1a1d17" />
              <ellipse cx="39" cy="33" rx="3" ry="3.4" fill="#1a1d17" />
              <path d="M27 45 L37 45" stroke="#1a1d17" strokeWidth="2" strokeLinecap="round" />
            </>
          )}
          {mood === 'furious' && (
            <>
              <path d="M19 27 L30 31" stroke="#3a0b0b" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M45 27 L34 31" stroke="#3a0b0b" strokeWidth="2.6" strokeLinecap="round" />
              <ellipse cx="25" cy="34" rx="3.2" ry="2.2" fill="#d1162a" />
              <ellipse cx="39" cy="34" rx="3.2" ry="2.2" fill="#d1162a" />
              <ellipse cx="32" cy="46" rx="5" ry="4" fill="#2a0909" />
            </>
          )}
        </g>
      )}
      <text x={hat ? 32 : 50} y={hat ? (headless ? 20 : 13) : 58} fontSize={hat ? 17 : 14} textAnchor="middle">
        {accessory}
      </text>
    </svg>
  )
}
