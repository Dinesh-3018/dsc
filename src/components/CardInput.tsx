import { PaymentField } from "@/components/PaymentField"
import { Badge } from "@/components/ui/badge"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { useMaskedInput } from "@/hooks/useMaskedInput"
import type { PaymentFormState } from "@/hooks/usePaymentForm"
import { CARD_LABELS, formatCardNumber } from "@/utils/card"
import { errorProps } from "@/utils/fieldIds"

export function CardInput({ form }: { form: PaymentFormState }) {
  const { values, cardType, visibleErrors } = form
  const input = useMaskedInput({
    display: formatCardNumber(values.cardNumber),
    keep: /\d/,
    onText: form.setCardNumber,
  })

  return (
    <PaymentField
      id="cardNumber"
      label="Card number"
      error={visibleErrors.cardNumber}
    >
      <InputGroup className="h-11">
        <InputGroupInput
          {...input}
          {...errorProps("cardNumber", visibleErrors.cardNumber)}
          id="cardNumber"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="1234 5678 9012 3456"
          onFocus={() => form.onFocus("cardNumber")}
          onBlur={(event) => form.onBlur("cardNumber", event)}
          className="h-full pl-4 tabular-nums"
        />
        {cardType && (
          <InputGroupAddon align="inline-end">
            <Badge
              key={cardType}
              className="animate-in duration-200 zoom-in-90 fade-in"
            >
              {CARD_LABELS[cardType]}
            </Badge>
          </InputGroupAddon>
        )}
      </InputGroup>
    </PaymentField>
  )
}
