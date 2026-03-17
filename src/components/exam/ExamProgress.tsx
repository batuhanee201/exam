import { useModeStore } from '../../store/modeStore'

interface Props {
  current: number
  total: number
  answered: number
}

export function ExamProgress({ current, total, answered }: Props) {
  const mode = useModeStore((s) => s.mode)
  const color = mode === 'GENEL' ? '#bf00ff' : '#00f5ff'
  const pct = Math.round((answered / total) * 100)

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between font-terminal text-xs opacity-60" style={{ color }}>
        <span>Soru {current + 1} / {total}</span>
        <span>{answered} cevaplandı ({pct}%)</span>
      </div>
      <div className="h-1" style={{ background: '#1e1e42' }}>
        <div
          className="h-full transition-all"
          style={{
            width: `${pct}%`,
            background: color,
            boxShadow: `0 0 8px ${color}`,
          }}
        />
      </div>
    </div>
  )
}
