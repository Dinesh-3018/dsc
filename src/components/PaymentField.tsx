import type { ReactNode } from "react"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { errorId } from "@/utils/fieldIds"

interface PaymentFieldProps {
  id: string
  label: string
  error?: string
  className?: string
  children: ReactNode
}

/** A label, its control and a reserved line for the error, so nothing jumps. */
export function PaymentField({
  id,
  label,
  error,
  className,
  children,
}: PaymentFieldProps) {
  return (
    <div className={className}>
      <Field
        data-invalid={Boolean(error)}
        className="gap-2 data-[invalid=true]:text-foreground"
      >
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {children}
      </Field>
      <div className="min-h-7 pt-1 pb-1.5">
        <FieldError id={errorId(id)} className="text-[0.8125rem] leading-5">
          {error}
        </FieldError>
      </div>
    </div>
  )
}
