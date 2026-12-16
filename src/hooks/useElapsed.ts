import { useEffect, useState } from "react"

/** Milliseconds since the component appeared, updated ten times a second. */
export function useElapsed(): number {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const timer = setInterval(() => setElapsed(performance.now() - start), 100)
    return () => clearInterval(timer)
  }, [])

  return elapsed
}
