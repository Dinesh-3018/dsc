/**
 * Line art in the style of the fine patterns printed on banknotes. The same
 * input always gives the same drawing, so a card number or a transaction ID
 * can be recognised by its pattern.
 */

/** Three wave heights and a twist, each from 0 to 1. */
export type EngravingShape = [number, number, number, number]

export interface EngravingOptions {
  centerX: number
  centerY: number
  innerRadius: number
  outerRadius: number
  lines: number
  points: number
  petals: [number, number, number]
}

const WAVE_HEIGHTS = [0.2, 0.12, 0.07]

/** Every group of four digits drives one value. An empty number is all zero. */
export function shapeFromDigits(digits: string): EngravingShape {
  const value = (group: number) => {
    const part = digits.slice(group * 4, group * 4 + 4)
    if (!part) return 0
    const size = Number(part.padEnd(4, "5")) / 9999
    return (0.35 + size * 0.65) * (part.length / 4)
  }
  return [value(0), value(1), value(2), value(3)]
}

export function shapeFromId(id: string): {
  shape: EngravingShape
  petals: [number, number, number]
} {
  const hex = id.replace(/[^\da-f]/gi, "").padEnd(16, "0")
  const byte = (index: number) =>
    parseInt(hex.slice(index * 2, index * 2 + 2), 16)
  const unit = (index: number) => byte(index) / 255
  const first = 3 + (byte(0) % 6)
  return {
    shape: [0.5 + unit(1) * 0.5, 0.3 + unit(2) * 0.7, unit(3), unit(4)],
    petals: [first, first * 2, first * 3],
  }
}

export function drawEngraving(
  shape: EngravingShape,
  phase: number,
  options: EngravingOptions
): string {
  const { centerX, centerY, innerRadius, outerRadius, lines, points, petals } =
    options
  const twist = shape[3] * Math.PI * 1.5
  let path = ""

  for (let line = 0; line < lines; line++) {
    const depth = line / Math.max(1, lines - 1)
    const radius = innerRadius + (outerRadius - innerRadius) * depth

    for (let point = 0; point < points; point++) {
      const angle = (point / points) * Math.PI * 2
      let wave = 1
      for (let i = 0; i < 3; i++) {
        const direction = i % 2 === 0 ? 1 : -1
        wave +=
          shape[i] *
          WAVE_HEIGHTS[i] *
          Math.sin(petals[i] * angle + direction * (phase + depth * twist))
      }
      const x = centerX + Math.cos(angle) * radius * wave
      const y = centerY + Math.sin(angle) * radius * wave
      path += `${point === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`
    }
    path += "Z"
  }
  return path
}
