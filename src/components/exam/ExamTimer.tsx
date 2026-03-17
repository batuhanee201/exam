import { formatDuration } from '../../lib/utils'

interface Props {
  secondsLeft: number | null
  elapsed: number
}

export function ExamTimer({ secondsLeft, elapsed }: Props) {
  if (secondsLeft === null) {
    return (
      <span className="font-terminal text-sm opacity-60" style={{ color: '#00f5ff' }}>
        {formatDuration(elapsed)}
      </span>
    )
  }
  const warning = secondsLeft <= 300
  return (
    <span
      className="font-terminal text-sm font-bold"
      style={{
        color: warning ? '#ff003c' : '#00f5ff',
        textShadow: warning ? '0 0 8px #ff003c' : '0 0 8px #00f5ff',
        animation: warning ? 'neon-pulse 1s ease-in-out infinite' : undefined,
      }}
    >
      {formatDuration(secondsLeft)}
    </span>
  )
}
