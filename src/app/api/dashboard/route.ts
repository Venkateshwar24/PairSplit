import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentMonth, getMonthDateRange } from '@/lib/utils/date'
import type { Category } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    let workspaceId = searchParams.get('workspace_id')

    if (!workspaceId) {
      const { data: member } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user.id)
        .maybeSingle()
      if (!member) return NextResponse.json({ error: 'No workspace' }, { status: 404 })
      workspaceId = member.workspace_id
    }

    const month = searchParams.get('month') ?? getCurrentMonth()
    const { from, to } = getMonthDateRange(month)

    const { data: transactions } = await supabase
      .from('transactions')
      .select('*')
      .eq('workspace_id', workspaceId)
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
      .eq('workspace_id', workspaceId)
      .eq('month', month)

    const budget_progress = (budgets ?? []).map((b) => ({
      category: b.category as Category,
      monthly_limit: Number(b.monthly_limit),
      amount_spent: spendByCategory[b.category] ?? 0,
    }))

    return NextResponse.json({
      total_expenses,
      total_income,
      net_balance: total_income - total_expenses,
      top_categories,
      recent_transactions: txList.slice(0, 5),
      budget_progress,
    })
  } catch (err) {
    console.error('Dashboard API error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
