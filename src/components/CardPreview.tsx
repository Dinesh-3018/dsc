import { useId } from "react"
import { cn } from "cn"

import { BrandMark } from "@/components/BrandMark"
import { Card } from "@/components/ui/card"
import { useEngraving } from "@/hooks/useEngraving"
import type { CardType, PaymentStatus } from "@/types/payment"
import { cardNumberGroups, cvvLength, formatExpiry } from "@/utils/card"
import type { EngravingOptions } from "@/utils/engraving"

const ENGRAVING: EngravingOptions = {
  centerX: 318,
  centerY: 118,
  innerRadius: 6,
  outerRadius: 330,
  lines: 34,
  points: 200,
  petals: [5, 9, 14],
}

const FACES: Record<CardType, string> = {
  visa: "bg-face-visa",
  mastercard: "bg-face-mastercard",
  amex: "bg-face-amex",
}

const FACE_CLASS =
  "@container absolute inset-0 block rounded-[1.4rem] p-0 text-white shadow-xl ring-0 backface-hidden transition-colors duration-500"

interface CardPreviewProps {
  cardNumber: string
  cardholderName: string
  expiry: string
  cvv: string
  cardType: CardType | null
  isCvvFocused: boolean
  status: PaymentStatus
}

/** One position on the card: the typed character, or a dot waiting for it. */
function Slot({ char }: { char?: string }) {
  return char ? (
    <span className="animate-in duration-200 fade-in slide-in-from-bottom-1">
      {char}
    </span>
  ) : (
    <span className="inline-flex w-[0.6em] justify-center">
      <span className="size-[0.22em] rounded-full bg-current opacity-45" />
    </span>
  )
}

function Slots({ text, length }: { text: string; length: number }) {
  return (
    <span className="inline-flex items-center">
      {Array.from({ length }, (_, i) => (
        <Slot key={i} char={text[i]} />
      ))}
    </span>
  )
}

/** The CVV is never readable on the card, only how much of it is typed. */
function HiddenCvv({ filled, length }: { filled: number; length: number }) {
  return (
    <span className="inline-flex items-center gap-[0.3em]">
      {Array.from({ length }, (_, i) => (
        <span
          key={i}
          className={cn(
            "size-[0.42em] rounded-full bg-current transition-opacity",
            i >= filled && "opacity-25"
          )}
        />
      ))}
    </span>
  )
}

function CardNumber({
  digits,
  type,
}: {
  digits: string
  type: CardType | null
}) {
  const groups = cardNumberGroups(type)
  return (
    <div className="flex h-[1.3em] items-center gap-[0.6em] text-[6.1cqw] leading-none font-medium tabular-nums">
      {groups.map((size, i) => {
        const start = groups.slice(0, i).reduce((sum, n) => sum + n, 0)
        return (
          <Slots
            key={i}
            text={digits.slice(start, start + size)}
            length={size}
          />
        )
      })}
    </div>
  )
}

export function CardPreview({
  cardNumber,
  cardholderName,
  expiry,
  cvv,
  cardType,
  isCvvFocused,
  status,
}: CardPreviewProps) {
  const engraving = useEngraving(cardNumber, status === "processing", ENGRAVING)
  const face = cardType ? FACES[cardType] : "bg-face-blank"
  const isAmex = cardType === "amex"
  const patternId = useId()

  return (
    <div
      role="img"
      aria-label="Preview of your card"
      className={cn(
        "aspect-[1.586] w-full transition-[filter] duration-700 perspective-[1400px]",
        (status === "failed" || status === "timeout") && "saturate-[0.25]",
        status === "failed" && "animate-refuse"
      )}
    >
      <div
        className={cn(
          "relative size-full transition-[rotate] duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)] transform-3d",
          isCvvFocused && !isAmex && "rotate-y-180"
        )}
      >
        <Card className={cn(FACE_CLASS, face)}>
          <svg
            viewBox="0 0 440 277"
            className="absolute inset-0 size-full opacity-35"
            aria-hidden="true"
          >
            <path
              id={patternId}
              ref={engraving}
              fill="none"
              stroke="currentColor"
              strokeWidth={0.8}
            />
          </svg>

          <div className="relative flex size-full flex-col justify-between p-[6.5cqw]">
            <div className="flex h-[9cqw] items-center justify-between">
              <Chip />
              {cardType && (
                <span
                  key={cardType}
                  className="animate-in duration-300 fade-in"
                >
                  <BrandMark type={cardType} />
                </span>
              )}
            </div>

            <div>
              <div className="flex h-[6cqw] justify-end text-[4cqw] leading-none font-medium">
                {isAmex && (isCvvFocused || cvv) && (
                  <HiddenCvv filled={cvv.length} length={cvvLength(cardType)} />
                )}
              </div>
              <CardNumber digits={cardNumber} type={cardType} />
            </div>

            <div className="flex items-end justify-between gap-[4cqw] text-[4cqw] leading-tight font-medium">
              <div className="min-w-0">
                <div className="text-[2.9cqw] font-normal opacity-75">
                  Cardholder
                </div>
                <div
                  className={cn("truncate", !cardholderName && "opacity-60")}
                >
                  {cardholderName || "Your name"}
                </div>
              </div>
              <div className="shrink-0 tabular-nums">
                <div className="text-[2.9cqw] font-normal opacity-75">
                  Expires
                </div>
                <div className={cn(!expiry && "opacity-60")}>
                  {formatExpiry(expiry) || "MM/YY"}
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card className={cn(FACE_CLASS, face, "rotate-y-180")}>
          <svg
            viewBox="0 0 440 277"
            className="absolute inset-0 size-full -scale-x-100 opacity-20"
            aria-hidden="true"
          >
            <use href={`#${patternId}`} />
          </svg>
          <div className="relative mt-[7cqw] h-[12cqw] bg-neutral-950" />
          <div className="relative mx-[6.5cqw] mt-[6cqw] flex items-center gap-[3cqw]">
            <div className="h-[10cqw] flex-1 rounded-[1cqw] bg-white/25" />
            <div className="flex h-[10cqw] items-center rounded-[1cqw] bg-white px-[3cqw] text-[5cqw] font-medium text-neutral-900">
              <HiddenCvv filled={cvv.length} length={cvvLength(cardType)} />
            </div>
          </div>
          <p className="relative mx-[6.5cqw] mt-[3cqw] text-right text-[3.2cqw] opacity-80">
            3 digits on the back of your card
          </p>
        </Card>
      </div>
    </div>
  )
}

function Chip() {
  return (
    <svg
      viewBox="0 0 44 34"
      className="h-full"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="42"
        height="32"
        rx="7"
        fill="currentColor"
        fillOpacity={0.16}
      />
      <path d="M1 12h13v10H1M43 12H30v10h13M14 1v32M30 1v32" />
    </svg>
  )
}
