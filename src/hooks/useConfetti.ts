import { useEffect, useRef } from "react"
import confetti from "canvas-confetti"

/** Timed to go off as the receipt comes out. */
const DELAY_MS = 350

const COLORS = ["#1447e6", "#00a67d", "#8fb0ff", "#c9ced6"]

const BURST = {
  particleCount: 22,
  spread: 50,
  startVelocity: 19,
  gravity: 0.7,
  ticks: 170,
  scalar: 0.75,
  colors: COLORS,
  disableForReducedMotion: true,
  // Below the dialogs, which sit at 50.
  zIndex: 40,
}

/** Two small bursts from the ends of the element, once, when it appears. */
export function useConfetti<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      const box = ref.current?.getBoundingClientRect()
      if (!box) return
      const y = box.top / window.innerHeight
      const left = box.left / window.innerWidth
      const right = box.right / window.innerWidth
      void confetti({ ...BURST, angle: 62, origin: { x: left, y } })
      void confetti({ ...BURST, angle: 118, origin: { x: right, y } })
    }, DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  return ref
}
