import { useState, useEffect, useRef } from 'react'

export function useExamTimer(timeLimitMin: number | null, onExpire: () => void) {
  const totalSeconds = timeLimitMin ? timeLimitMin * 60 : null
  const [secondsLeft, setSecondsLeft] = useState<number | null>(totalSeconds)
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef<number>(Date.now())
  // Stable ref for onExpire — avoids re-creating the interval on every parent render
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  useEffect(() => {
    const interval = setInterval(() => {
      const delta = Math.floor((Date.now() - startRef.current) / 1000)
      setElapsed(delta)
      if (totalSeconds !== null) {
        const left = Math.max(0, totalSeconds - delta)
        setSecondsLeft(left)
        if (left === 0) {
          clearInterval(interval)
          onExpireRef.current()
        }
      }
    }, 1000)
    return () => clearInterval(interval)
    // Only re-run if timeLimitMin changes (e.g., exam swap), not on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalSeconds])

  return { secondsLeft, elapsed }
}
