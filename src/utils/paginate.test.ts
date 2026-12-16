import { describe, expect, it } from "vitest"

import { paginate } from "@/utils/paginate"

const list = Array.from({ length: 12 }, (_, i) => i + 1)

describe("paginate", () => {
  it("cuts full and partial pages", () => {
    expect(paginate(list, 0, 5)).toMatchObject({ from: 1, to: 5, pageCount: 3 })
    expect(paginate(list, 2, 5)).toMatchObject({
      items: [11, 12],
      from: 11,
      to: 12,
    })
  })

  it("stays inside the list", () => {
    expect(paginate(list, 99, 5).page).toBe(2)
    expect(paginate(list, -1, 5).page).toBe(0)
    expect(paginate([], 0, 5)).toMatchObject({ from: 0, to: 0, pageCount: 1 })
  })
})
