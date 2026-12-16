import { PaymentField } from "@/components/PaymentField"
import { Input } from "@/components/ui/input"
import { useMaskedInput } from "@/hooks/useMaskedInput"
import type { PaymentFormState } from "@/hooks/usePaymentForm"
import { formatExpiry } from "@/utils/card"
import { errorProps } from "@/utils/fieldIds"

export function ExpiryInput({ form }: { form: PaymentFormState }) {
  const error = form.visibleErrors.expiry
  const input = useMaskedInput({
    display: formatExpiry(form.values.expiry),
    keep: /\d/,
    onText: form.setExpiry,
  })

  return (
    <PaymentField id="expiry" label="Expiry date" error={error}>
      <Input
        {...input}
        {...errorProps("expiry", error)}
        id="expiry"
        inputMode="numeric"
        autoComplete="cc-exp"
        placeholder="MM/YY"
        onFocus={() => form.onFocus("expiry")}
        onBlur={(event) => form.onBlur("expiry", event)}
        className="h-11 px-4 tabular-nums"
      />
    </PaymentField>
  )
}
