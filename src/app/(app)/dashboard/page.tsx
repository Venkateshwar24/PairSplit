import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from '@/components/dashboard/DashboardClient'
import type { DashboardData, Category } from '@/types'
import { getCurrentMonth, getMonthDateRange } from '@/lib/utils/date'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!member) redirect('/onboarding')

  // Fetch dashboard data directly from Supabase
  const month = getCurrentMonth()
  const { from, to } = getMonthDateRange(month)

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('workspace_id', member.workspace_id)
    .gte('date', from)
    .lte('date', to)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })

  const txList = transactions ?? []

  const total_expenses = txList
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const total_income = txList
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const spendByCategory: Record<string, number> = {}
  for (const tx of txList.filter((t) => t.type === 'expense')) {
    spendByCategory[tx.category] = (spendByCategory[tx.category] ?? 0) + Number(tx.amount)
  }

  const top_categories = Object.entries(spendByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([category, amount]) => ({ category: category as Category, amount }))

  const { data: budgets } = await supabase
    .from('budgets')
    .select('category, monthly_limit')
    .eq('workspace_id', member.workspace_id)
    .eq('month', month)

  const budget_progress = (budgets ?? []).map((b) => ({
    category: b.category as Category,
    monthly_limit: Number(b.monthly_limit),
    amount_spent: spendByCategory[b.category] ?? 0,
  }))

  const initialData: DashboardData = {
    total_expenses,
    total_income,
    net_balance: total_income - total_expenses,
    top_categories,
    recent_transactions: txList.slice(0, 5),
    budget_progress,
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-white">Dashboard</h1>
      <DashboardClient initialData={initialData} workspaceId={member.workspace_id} />
    </div>
  )
}
