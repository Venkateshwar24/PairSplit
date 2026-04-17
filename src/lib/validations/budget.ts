import { z } from 'zod'

export const setBudgetSchema = z.object({
  monthly_limit: z.number().positive('Budget must be a positive amount'),
})

export type SetBudgetInput = z.infer<typeof setBudgetSchema>
