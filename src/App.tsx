import { AppHeader } from "@/components/AppHeader"
import { CardPreview } from "@/components/CardPreview"
import { PaymentForm } from "@/components/PaymentForm"
import { StatusScreen } from "@/components/StatusScreen"
import { TransactionDetails } from "@/components/TransactionDetails"
import { TransactionHistory } from "@/components/TransactionHistory"
import { useCheckout } from "@/hooks/useCheckout"
import { useCheckoutShortcuts } from "@/hooks/useCheckoutShortcuts"

export default function App() {
  const checkout = useCheckout()
  const { form, returnFocus, status, transaction } = checkout
  const { pay, retry, changeCard, startNew } = checkout
  useCheckoutShortcuts(checkout)

  return (
    <div className="flex min-h-svh flex-col lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <header className="px-5 pt-5 sm:px-10 lg:col-start-1 lg:px-16 lg:pt-8">
        <div className="mx-auto w-full max-w-md lg:mr-0">
          <AppHeader />
        </div>
      </header>

      <div className="contents lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:block lg:bg-muted lg:dark:bg-card/60">
        <aside className="px-5 pt-5 sm:px-10 lg:px-16 lg:pt-20">
          <div className="mx-auto w-full max-w-md lg:ml-0">
            <CardPreview
              cardNumber={form.values.cardNumber}
              cardholderName={form.values.cardholderName}
              expiry={form.values.expiry}
              cvv={form.values.cvv}
              cardType={form.cardType}
              isCvvFocused={status === "idle" && form.focused === "cvv"}
              status={status}
            />
          </div>
        </aside>
        <div className="order-last px-5 pt-4 pb-12 sm:px-10 lg:px-16 lg:pt-10">
          <div className="mx-auto w-full max-w-md lg:ml-0">
            <TransactionHistory />
          </div>
        </div>
      </div>

      <main className="px-5 pt-8 pb-10 sm:px-10 lg:col-start-1 lg:row-start-2 lg:px-16 lg:pt-10">
        <div className="mx-auto w-full max-w-md lg:mr-0">
          {status === "idle" || !transaction ? (
            <PaymentForm
              form={form}
              openTransaction={transaction}
              returnFocus={returnFocus}
              onPay={pay}
              onStartNew={startNew}
            />
          ) : (
            <StatusScreen
              key={transaction.attempts.length}
              transaction={transaction}
              onRetry={() => retry(transaction)}
              onChangeCard={() => changeCard(transaction)}
              onStartNew={startNew}
            />
          )}
        </div>
      </main>

      <TransactionDetails checkout={checkout} />
    </div>
  )
}
