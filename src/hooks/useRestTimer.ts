import { useState, useEffect, useCallback, useRef } from 'react'

export function useRestTimer(defaultSeconds = 90) {
  const [isRunning, setIsRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(defaultSeconds)
  const [totalTime, setTotalTime] = useState(defaultSeconds)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const start = useCallback((seconds?: number) => {
    const t = seconds ?? defaultSeconds
    setTotalTime(t)
    setTimeLeft(t)
    setIsRunning(true)
  }, [defaultSeconds])

  const stop = useCallback(() => {
    setIsRunning(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    stop()
    setTimeLeft(totalTime)
  }, [stop, totalTime])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            // Vibrate on completion if available
            if (navigator.vibrate) navigator.vibrate([200, 100, 200])
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning])

  const progress = totalTime > 0 ? (totalTime - timeLeft) / totalTime : 0

  return { isRunning, timeLeft, progress, totalTime, start, stop, reset }
}
