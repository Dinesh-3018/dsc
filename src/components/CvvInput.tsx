import { PaymentField } from "@/components/PaymentField"
import { Input } from "@/components/ui/input"
import { useMaskedInput } from "@/hooks/useMaskedInput"
import type { PaymentFormState } from "@/hooks/usePaymentForm"
import { cvvLength } from "@/utils/card"
import { errorProps } from "@/utils/fieldIds"

export function CvvInput({ form }: { form: PaymentFormState }) {
  const error = form.visibleErrors.cvv
  const input = useMaskedInput({
    display: form.values.cvv,
    keep: /\d/,
    onText: form.setCvv,
  })

  return (
    <PaymentField id="cvv" label="CVV" error={error}>
      <Input
        {...input}
        {...errorProps("cvv", error)}
        id="cvv"
        inputMode="numeric"
        autoComplete="cc-csc"
        placeholder={"0".repeat(cvvLength(form.cardType))}
        onFocus={() => form.onFocus("cvv")}
        onBlur={(event) => form.onBlur("cvv", event)}
        className="h-11 px-4 tabular-nums"
      />
    </PaymentField>
  )
}
