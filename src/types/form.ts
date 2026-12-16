import type { z } from "zod"

import type { paymentFormSchema } from "@/utils/validation"

/** Card number, expiry and CVV are kept as digits. Formatting is display only. */
export type PaymentFormValues = z.infer<typeof paymentFormSchema>

export type FormField = keyof PaymentFormValues

export type FormErrors = Partial<Record<FormField, string>>
