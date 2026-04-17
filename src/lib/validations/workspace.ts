import { z } from 'zod'
import { DEFAULT_CURRENCY, DEFAULT_TIMEZONE } from '@/lib/constants'

export const createWorkspaceSchema = z.object({
  household_name: z
    .string()
    .min(1, 'Household name is required')
    .max(100, 'Household name is too long'),
  currency: z.string().default(DEFAULT_CURRENCY),
  timezone: z.string().default(DEFAULT_TIMEZONE),
})

export const inviteSchema = z.object({
  invited_email: z.string().email('Invalid email address'),
})

export const acceptInviteSchema = z.object({
  code: z.string().min(1, 'Invite code is required'),
})

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>
export type InviteInput = z.infer<typeof inviteSchema>
export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>
