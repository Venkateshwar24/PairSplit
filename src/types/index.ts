export type UserRole = 'owner' | 'partner'
export type InviteStatus = 'pending' | 'accepted' | 'declined'
export type TransactionType = 'income' | 'expense'
export type SplitType = 'personal' | 'equal' | 'percentage' | 'amount'
export type Category =
  | 'Food'
  | 'Transport'
  | 'Utilities'
  | 'Rent'
  | 'Entertainment'
  | 'Health'
  | 'Shopping'
  | 'Other'
export type PaymentMode =
  | 'Cash'
  | 'UPI'
  | 'Credit Card'
  | 'Debit Card'
  | 'Net Banking'
  | 'Other'

export interface SplitDetails {
  type: SplitType
  owner_share?: number
  partner_share?: number
}

export interface Profile {
  id: string
  display_name: string | null
  avatar_url: string | null
  created_at: string
}

export interface Workspace {
  id: string
  household_name: string
  currency: string
  timezone: string
  owner_id: string
  created_at: string
}

export interface WorkspaceMember {
  workspace_id: string
  user_id: string
  role: UserRole
  joined_at: string
}

export interface Invite {
  id: string
  workspace_id: string
  invited_email: string
  code: string
  status: InviteStatus
  expires_at: string
  created_at: string
}

export interface Transaction {
  id: string
  workspace_id: string
  owner_id: string
  title: string
  amount: number
  type: TransactionType
  category: Category
  payment_mode: PaymentMode
  date: string
  split_type: SplitType
  split_details: SplitDetails
  notes: string | null
  created_at: string
}

export interface Budget {
  id: string
  workspace_id: string
  category: Category
  monthly_limit: number
  month: string
  created_at: string
}

export interface BudgetWithSpend extends Budget {
  amount_spent: number
}

export interface DashboardData {
  total_expenses: number
  total_income: number
  net_balance: number
  top_categories: { category: Category; amount: number }[]
  recent_transactions: Transaction[]
  budget_progress: { category: Category; monthly_limit: number; amount_spent: number }[]
}
