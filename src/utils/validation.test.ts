import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { PaymentFormValues } from "@/types/form"
import { validateForm } from "@/utils/validation"

const VALID: PaymentFormValues = {
  amount: "100",
  currency: "INR",
  cardholderName: "Asha Raman",
  cardNumber: "4242424242424242",
  expiry: "1228",
  cvv: "123",
}
const AMEX = "371449635398431"

const check = (changes: Partial<PaymentFormValues>) =>
  validateForm({ ...VALID, ...changes })

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 16))
})
afterEach(() => vi.useRealTimers())

describe("validateForm", () => {
  it("finds nothing wrong with a complete form", () => {
    expect(check({})).toEqual({})
    expect(check({ cardNumber: AMEX, cvv: "1234" })).toEqual({})
  })

  it("asks for every empty field, each with its own message", () => {
    const empty = { amount: "", cardholderName: "", cardNumber: "" }
    expect(check({ ...empty, expiry: "", cvv: "" })).toEqual({
      amount: "Enter an amount.",
      cardholderName: "Enter the name on the card.",
      cardNumber: "Enter your card number.",
      expiry: "Enter the expiry date.",
      cvv: "Enter the CVV.",
    })
  })

  it("still checks the CVV and the limit while other fields are wrong", () => {
    const errors = check({ cardholderName: "", amount: "1000001", cvv: "12" })
    expect(errors.amount).toMatch(/limit/)
    expect(errors.cvv).toMatch(/3 digits/)
  })

  it.each([
    ["1226", undefined],
    ["0130", undefined],
    ["1126", "This card has expired."],
    ["1325", "The month must be 01 to 12."],
    ["0028", "The month must be 01 to 12."],
    ["122", "Use the format MM/YY."],
    ["1299", "Check the expiry year."],
  ])("expiry %s gives %s", (expiry, message) => {
    expect(check({ expiry }).expiry).toBe(message)
  })

  it("needs a 3 digit CVV, or 4 for Amex", () => {
    expect(check({ cvv: "12" }).cvv).toBe("The CVV must be 3 digits.")
    expect(check({ cardNumber: AMEX, cvv: "123" }).cvv).toMatch(/Amex/)
  })

  it.each([
    ["4242", /too short/],
    ["4242424242424241", /not valid/],
    ["6011111111111117", /We accept/],
  ])("card number %s is rejected with a reason", (cardNumber, message) => {
    expect(check({ cardNumber }).cardNumber).toMatch(message)
  })

  it("needs an amount above zero and within the limit", () => {
    expect(check({ amount: "0.01" })).toEqual({})
    expect(check({ amount: "0" }).amount).toMatch(/above zero/)
    expect(check({ amount: "1000000" })).toEqual({})
    expect(check({ amount: "10000.01", currency: "USD" }).amount).toMatch(
      /\$10,000\.00/
    )
  })

  it("allows real names from any script", () => {
    expect(check({ cardholderName: "Mary-Jane O'Neil Jr." })).toEqual({})
    expect(check({ cardholderName: "दिनेश" })).toEqual({})
    expect(check({ cardholderName: "Asha 5" }).cardholderName).toMatch(
      /numbers/
    )
  })
})
