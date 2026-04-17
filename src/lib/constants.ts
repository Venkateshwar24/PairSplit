import type { Category, PaymentMode, SplitType } from '@/types'

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Utilities',
  'Rent',
  'Entertainment',
  'Health',
  'Shopping',
  'Other',
]

export const PAYMENT_MODES: PaymentMode[] = [
  'Cash',
  'UPI',
  'Credit Card',
  'Debit Card',
  'Net Banking',
  'Other',
]

export const SPLIT_TYPES: SplitType[] = ['personal', 'equal', 'percentage', 'amount']

export const SPLIT_TYPE_LABELS: Record<SplitType, string> = {
  personal: 'Personal',
  equal: 'Shared Equal (50/50)',
  percentage: 'Shared by Percentage',
  amount: 'Shared by Amount',
}

export const CATEGORY_EMOJI: Record<Category, string> = {
  Food: '🍽️',
  Transport: '🚗',
  Utilities: '💡',
  Rent: '🏠',
  Entertainment: '🎬',
  Health: '🏥',
  Shopping: '🛍️',
  Other: '📦',
}

export const DEFAULT_CURRENCY = 'INR'
export const DEFAULT_TIMEZONE = 'Asia/Kolkata'
