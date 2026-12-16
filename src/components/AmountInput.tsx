import { PaymentField } from "@/components/PaymentField"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useMaskedInput } from "@/hooks/useMaskedInput"
import type { PaymentFormState } from "@/hooks/usePaymentForm"
import { errorProps } from "@/utils/fieldIds"
import { CURRENCIES, groupAmount, isCurrency } from "@/utils/money"

interface AmountInputProps {
  form: PaymentFormState
  /** A payment that has already been sent keeps its amount. */
  locked: boolean
}

export function AmountInput({ form, locked }: AmountInputProps) {
  const { values, visibleErrors } = form
  const input = useMaskedInput({
    display: groupAmount(values.amount, values.currency),
    keep: /[\d.]/,
    onText: form.setAmount,
  })

  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      <PaymentField id="amount" label="Amount" error={visibleErrors.amount}>
        <InputGroup className="h-12 sm:h-16" data-disabled={locked}>
          <InputGroupAddon className="pl-4 text-xl font-normal sm:pl-5 sm:text-3xl">
            {CURRENCIES[values.currency].symbol}
          </InputGroupAddon>
          <InputGroupInput
            {...input}
            {...errorProps("amount", visibleErrors.amount)}
            id="amount"
            inputMode="decimal"
            autoComplete="transaction-amount"
            placeholder="0.00"
            disabled={locked}
            onFocus={() => form.onFocus("amount")}
            onBlur={(event) => form.onBlur("amount", event)}
            className="h-full text-xl font-semibold tracking-tight tabular-nums placeholder:font-normal placeholder:text-muted-foreground/60 sm:text-3xl md:text-3xl"
          />
        </InputGroup>
      </PaymentField>

      <PaymentField id="currency" label="Currency">
        <Select
          value={values.currency}
          disabled={locked}
          onValueChange={(value) => {
            if (isCurrency(value)) form.setCurrency(value)
          }}
        >
          <SelectTrigger
            id="currency"
            className="w-24 rounded-4xl px-4 text-base data-[size=default]:h-12 sm:data-[size=default]:h-16"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" alignItemWithTrigger={false}>
            <SelectGroup>
              {Object.entries(CURRENCIES).map(([code, { name }]) => (
                <SelectItem key={code} value={code}>
                  {code}
                  <span className="font-normal opacity-70">{name}</span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </PaymentField>
    </div>
  )
}
