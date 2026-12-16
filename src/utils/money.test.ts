import { expect, it } from "vitest"

import {
  cleanAmount,
  formatMoney,
  groupAmount,
  toMinorUnits,
} from "@/utils/money"

it("converts to minor units without rounding errors", () => {
  expect(toMinorUnits("19.99")).toBe(1999)
  expect(toMinorUnits("0.1")).toBe(10)
  expect(toMinorUnits("1234")).toBe(123400)
})

it("cleans what was typed or pasted", () => {
  expect(cleanAmount("1,200.505")).toBe("1200.50")
  expect(cleanAmount("007")).toBe("7")
  expect(cleanAmount(".5")).toBe("0.5")
  expect(cleanAmount("1.2.3")).toBe("1.23")
})

it("groups and formats for the currency", () => {
  expect(groupAmount("125000", "INR")).toBe("1,25,000")
  expect(groupAmount("125000.", "USD")).toBe("125,000.")
  expect(formatMoney(12500000, "INR")).toBe("₹1,25,000.00")
  expect(formatMoney(1999, "USD")).toBe("$19.99")
})
