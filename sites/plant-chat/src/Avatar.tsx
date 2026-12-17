import { moodOf, type PlantDef } from './plants'

/** A plant's avatar: its emoji in a pot-coloured circle, with a mood ring and a posture that follows its health. */
export default function Avatar({ def, health, size = 44, online }: { def: PlantDef; health: number; size?: number; online?: boolean }) {
  const mood = moodOf(health)
  return (
    <span
      className={`pc-avatar mood-${mood}`}
      style={{ width: size, height: size, fontSize: size * 0.52, ['--plant' as string]: def.color }}
      aria-label={`${def.name}, ${mood}`}
    >
      <span className="pc-avatar-emoji">{def.emoji}</span>
      {online && <span className="pc-online" />}
    </span>
  )
}

export function GroupAvatar({ size = 44 }: { size?: number }) {
  return (
    <span className="pc-avatar pc-avatar-group" style={{ width: size, height: size, fontSize: size * 0.3 }} aria-label="Group chat">
      <span>🌿</span><span>🌵</span><span>🪴</span><span>🌸</span>
    </span>
  )
}
