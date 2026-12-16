import { useEffect, type FormEvent } from "react"

import { AmountInput } from "@/components/AmountInput"
import { CardInput } from "@/components/CardInput"
import { CvvInput } from "@/components/CvvInput"
import { ExpiryInput } from "@/components/ExpiryInput"
import { OfflineNotice } from "@/components/OfflineNotice"
import { PaymentField } from "@/components/PaymentField"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ReturnFocus } from "@/hooks/useCheckout"
import { useOnlineStatus } from "@/hooks/useOnlineStatus"
import type { PaymentFormState } from "@/hooks/usePaymentForm"
import type { Transaction } from "@/types/payment"
import { MAX_ATTEMPTS } from "@/utils/constants"
import { errorProps } from "@/utils/fieldIds"
import { focusInView } from "@/utils/focus"
import { describeMissing } from "@/utils/messages"
import { formatMoney, toMinorUnits } from "@/utils/money"

interface PaymentFormProps {
  form: PaymentFormState
  /** Set when the card is being changed on a payment that did not go through. */
  openTransaction?: Transaction
  /** Where to put focus when the form comes back after a result screen. */
  returnFocus: ReturnFocus | null
  onPay: () => void
  onStartNew: () => void
}

export function PaymentForm({
  form,
  openTransaction,
  returnFocus,
  onPay,
  onStartNew,
}: PaymentFormProps) {
  const { values, visibleErrors, errors, isValid } = form
  const isOnline = useOnlineStatus()
  const total = toMinorUnits(values.amount)

  useEffect(() => {
    if (returnFocus) focusInView(document.getElementById(returnFocus.field))
  }, [returnFocus])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isValid && isOnline) onPay()
  }

  return (
    <section aria-labelledby="payment-title" className="scroll-my-6">
      <h1
        id="payment-title"
        className="text-3xl font-semibold tracking-tight text-balance"
      >
        {openTransaction ? "Use another card" : "Pay by card"}
      </h1>
      <p className="mt-2 mb-8 text-sm leading-6 text-muted-foreground">
        {openTransaction ? (
          `This will be attempt ${openTransaction.attempts.length + 1} of ${MAX_ATTEMPTS}. The amount and the transaction ID stay the same.`
        ) : (
          <>
            No real card is charged here. To test, use{" "}
            <span className="whitespace-nowrap text-foreground tabular-nums">
              4242 4242 4242 4242
            </span>{" "}
            with any future expiry date and any CVV.
          </>
        )}
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
        <AmountInput form={form} locked={Boolean(openTransaction)} />

        <PaymentField
          id="cardholderName"
          label="Cardholder name"
          error={visibleErrors.cardholderName}
        >
          <Input
            {...errorProps("cardholderName", visibleErrors.cardholderName)}
            id="cardholderName"
            autoComplete="cc-name"
            autoCapitalize="words"
            spellCheck={false}
            maxLength={40}
            placeholder="As printed on the card"
            value={values.cardholderName}
            onChange={(event) => form.setCardholderName(event.target.value)}
            onFocus={() => form.onFocus("cardholderName")}
            onBlur={(event) => form.onBlur("cardholderName", event)}
            className="h-11 px-4"
          />
        </PaymentField>

        <CardInput form={form} />

        <div className="grid grid-cols-2 gap-3">
          <ExpiryInput form={form} />
          <CvvInput form={form} />
        </div>

        {!isOnline && <OfflineNotice />}

        <Button
          type="submit"
          size="lg"
          disabled={!isValid || !isOnline}
          aria-describedby="payment-hint"
          className="mt-2 h-12 w-full text-base tabular-nums"
        >
          Pay {total > 0 && formatMoney(total, values.currency)}
        </Button>
        <p
          id="payment-hint"
          className="mt-2 min-h-10 text-center text-[0.8125rem] leading-5 text-balance text-muted-foreground"
        >
          {isValid
            ? "Only the last 4 digits of your card are kept in your history."
            : describeMissing(errors)}
        </p>
        {openTransaction && (
          <Button variant="ghost" className="self-center" onClick={onStartNew}>
            Start a new payment instead
          </Button>
        )}
      </form>
    </section>
  )
}
