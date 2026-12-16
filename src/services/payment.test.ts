import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { processPayment } from "@/services/mockGateway"
import { requestPayment } from "@/services/paymentService"
import type { PaymentPayload } from "@/types/payment"

const payload = (): PaymentPayload => ({
  transactionId: crypto.randomUUID(),
  cardholderName: "Asha Raman",
  cardNumber: "4242424242424242",
  expiry: "12/28",
  cvv: "123",
  amount: 10000,
  currency: "INR",
})

const browser = new EventTarget()

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal("window", browser)
  vi.stubGlobal("navigator", { onLine: true })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("mock gateway", () => {
  it("answers about 60% success, 25% failed and 15% delayed", async () => {
    const total = 5000
    const { signal } = new AbortController()
    const replies = Array.from({ length: total }, () =>
      processPayment(payload(), signal)
    )
    await vi.runAllTimersAsync()
    const counts = { success: 0, failed: 0, delayed: 0 }
    for (const { status } of await Promise.all(replies)) counts[status]++
    expect(counts.success / total).toBeCloseTo(0.6, 1)
    expect(counts.failed / total).toBeCloseTo(0.25, 1)
    expect(counts.delayed / total).toBeCloseTo(0.15, 1)
  })

  it("answers after 2 seconds, or 8 when delayed", async () => {
    const { signal } = new AbortController()
    const settled = vi.fn()

    vi.spyOn(Math, "random").mockReturnValue(0.1)
    void processPayment(payload(), signal).then(settled)
    await vi.advanceTimersByTimeAsync(1999)
    expect(settled).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toHaveBeenCalledOnce()

    vi.spyOn(Math, "random").mockReturnValue(0.9)
    void processPayment(payload(), signal).then(settled)
    await vi.advanceTimersByTimeAsync(7999)
    expect(settled).toHaveBeenCalledOnce()
    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toHaveBeenCalledTimes(2)
  })

  it("never charges the same transaction ID twice", async () => {
    const { signal } = new AbortController()
    const request = payload()
    vi.spyOn(Math, "random").mockReturnValue(0.1)
    const first = processPayment(request, signal)
    await vi.runAllTimersAsync()
    vi.spyOn(Math, "random").mockReturnValue(0.7)
    const second = processPayment(request, signal)
    await vi.runAllTimersAsync()
    expect(await second).toEqual(await first)
  })
})

describe("requestPayment", () => {
  it("aborts after 6 seconds and reports a timeout", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.9)
    const settled = vi.fn()
    void requestPayment(payload()).then(settled)
    await vi.advanceTimersByTimeAsync(5999)
    expect(settled).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toHaveBeenCalledWith(
      expect.objectContaining({ status: "timeout" })
    )
    expect(vi.getTimerCount()).toBe(0)
  })

  it("passes on the reason when the bank declines", async () => {
    vi.spyOn(Math, "random").mockReturnValueOnce(0.7).mockReturnValue(0)
    const result = requestPayment(payload())
    await vi.runAllTimersAsync()
    expect(await result).toEqual({
      status: "failed",
      code: "insufficient_funds",
      reason: "Insufficient funds",
    })
  })

  it("keeps a lost connection apart from a decline", async () => {
    const result = requestPayment(payload())
    await vi.advanceTimersByTimeAsync(500)
    browser.dispatchEvent(new Event("offline"))
    expect(await result).toMatchObject({ status: "failed", code: "network" })
  })
})
