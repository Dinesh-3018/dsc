import { useMemo } from "react"

import { drawEngraving, shapeFromId } from "@/utils/engraving"

interface RosetteProps {
  /** The transaction ID. The same ID always draws the same rosette. */
  id: string
  lines?: number
  className?: string
}

export function Rosette({ id, lines = 5, className }: RosetteProps) {
  const path = useMemo(() => {
    const { shape, petals } = shapeFromId(id)
    return drawEngraving(shape, 0, {
      centerX: 50,
      centerY: 50,
      innerRadius: 10,
      outerRadius: 35,
      lines,
      points: 150,
      petals,
    })
  }, [id, lines])

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
