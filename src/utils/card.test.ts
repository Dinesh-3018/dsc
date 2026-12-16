import { describe, expect, it } from "vitest"

import {
  detectCardType,
  formatCardNumber,
  formatExpiry,
  parseExpiry,
  passesLuhn,
} from "@/utils/card"

describe("detectCardType", () => {
  it.each([
    ["4", "visa"],
    ["51", "mastercard"],
    ["55", "mastercard"],
    ["2221", "mastercard"],
    ["2720", "mastercard"],
    ["34", "amex"],
    ["37", "amex"],
    ["5", null],
    ["56", null],
    ["2220", null],
    ["2721", null],
    ["6011", null],
    ["", null],
  ])("reads %s as %s", (digits, type) => {
    expect(detectCardType(digits)).toBe(type)
  })
})

describe("formatting", () => {
  it("adds a space every 4 digits", () => {
    expect(formatCardNumber("4242424242424242")).toBe("4242 4242 4242 4242")
    expect(formatCardNumber("42424")).toBe("4242 4")
  })

  it("groups Amex the way it is printed", () => {
    expect(formatCardNumber("371449635398431")).toBe("3714 496353 98431")
  })

  it("adds the slash to the expiry date", () => {
    expect(formatExpiry("12")).toBe("12")
    expect(formatExpiry("1228")).toBe("12/28")
  })
})

describe("parseExpiry", () => {
  it.each([
    ["5", "05"],
    ["1", "1"],
    ["1/", "01"],
    ["12/28", "1228"],
    ["12/2028", "1228"],
  ])("turns %s into %s", (text, digits) => {
    expect(parseExpiry(text)).toBe(digits)
  })

  it("does not add a zero while deleting", () => {
    expect(parseExpiry("5", true)).toBe("5")
  })
})

describe("passesLuhn", () => {
  it("accepts real test numbers and rejects a typing slip", () => {
    expect(passesLuhn("4242424242424242")).toBe(true)
    expect(passesLuhn("371449635398431")).toBe(true)
    expect(passesLuhn("4242424242424241")).toBe(false)
  })
})
