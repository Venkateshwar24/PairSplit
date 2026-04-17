import { z } from 'zod'
import { CATEGORIES, PAYMENT_MODES } from '@/lib/constants'

// discriminatedUnion requires plain ZodObjects — no .refine() wrappers.
// Cross-field validation (percentage sums to 100, amount sums to total)
// is handled in the parent schema's .superRefine() below.
const splitDetailsSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('personal') }),
  z.object({ type: z.literal('equal') }),
  z.object({
    type: z.literal('percentage'),
    owner_share: z.number().min(0).max(100),
    partner_share: z.number().min(0).max(100),
  }),
  z.object({
    type: z.literal('amount'),
    owner_share: z.number().min(0),
    partner_share: z.number().min(0),
  }),
])

const baseTransactionSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  amount: z.number().positive('Amount must be positive'),
  type: z.enum(['income', 'expense']),
  category: z.enum(CATEGORIES as [string, ...string[]]),
  payment_mode: z.enum(PAYMENT_MODES as [string, ...string[]]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  split_type: z.enum(['personal', 'equal', 'percentage', 'amount']),
  split_details: splitDetailsSchema,
  notes: z.string().max(500).optional(),
})

// Cross-field validation lives here so .partial() works on baseTransactionSchema
export const createTransactionSchema = baseTransactionSchema.superRefine((data, ctx) => {
  if (data.split_details.type === 'percentage') {
    const { owner_share, partner_share } = data.split_details
    if (Math.abs(owner_share + partner_share - 100) > 0.01) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Percentage shares must total 100',
        path: ['split_details'],
      })
    }
  }
  if (data.split_details.type === 'amount') {
    const { owner_share, partner_share } = data.split_details
    if (Math.abs(owner_share + partner_share - data.amount) > 0.01) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Amount shares must total the transaction amount',
        path: ['split_details'],
      })
    }
  }
})

// .partial() on the base schema (before .superRefine) so all fields become optional
export const updateTransactionSchema = baseTransactionSchema.partial()

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>
