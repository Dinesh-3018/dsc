import type { CardType } from "@/types/payment"

export function BrandMark({ type }: { type: CardType }) {
  if (type === "mastercard") {
    return (
      <svg viewBox="0 0 48 30" className="h-[9cqw]" aria-hidden="true">
        <circle cx="15" cy="15" r="15" fill="#eb001b" />
        <circle cx="33" cy="15" r="15" fill="#f79e1b" />
        <path d="M24 3a15 15 0 0 1 0 24 15 15 0 0 1 0-24Z" fill="#ff5f00" />
      </svg>
    )
  }
  return type === "visa" ? (
    <span className="text-[7.5cqw] leading-none font-extrabold tracking-tight italic">
      VISA
    </span>
  ) : (
    <span className="rounded-[0.8cqw] border-[0.4cqw] border-current px-[1.6cqw] py-[1cqw] text-[4.2cqw] leading-none font-extrabold">
      AMEX
    </span>
  )
}
