import { useEffect, useRef } from "react"

import {
  drawEngraving,
  shapeFromDigits,
  type EngravingOptions,
  type EngravingShape,
} from "@/utils/engraving"

const EASE_MS = 160
const FLOW_PER_MS = 0.0032

/**
 * Draws the pattern for a card number into an SVG path. It eases towards the
 * new shape as digits arrive, and keeps moving while a payment is in flight.
 * It writes to the path directly so React does not render on every frame.
 */
export function useEngraving(
  digits: string,
  flowing: boolean,
  options: EngravingOptions
) {
  const ref = useRef<SVGPathElement>(null)
  const shape = useRef<EngravingShape>([0, 0, 0, 0])
  const phase = useRef(0)
  const speed = useRef(0)

  useEffect(() => {
    const target = shapeFromDigits(digits)
    const draw = () =>
      ref.current?.setAttribute(
        "d",
        drawEngraving(shape.current, phase.current, options)
      )

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shape.current = target
      draw()
      return
    }

    let frame = 0
    let last = performance.now()
    const step = (now: number) => {
      const elapsed = Math.min(now - last, 50)
      last = now
      const ease = 1 - Math.exp(-elapsed / EASE_MS)
      const targetSpeed = flowing ? FLOW_PER_MS : 0

      shape.current = shape.current.map(
        (value, i) => value + (target[i] - value) * ease
      ) as EngravingShape
      speed.current += (targetSpeed - speed.current) * ease
      phase.current += speed.current * elapsed
      draw()

      const settled =
        speed.current < 0.00002 &&
        shape.current.every((value, i) => Math.abs(target[i] - value) < 0.002)
      if (flowing || !settled) frame = requestAnimationFrame(step)
    }

    draw()
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [digits, flowing, options])

  return ref
}
