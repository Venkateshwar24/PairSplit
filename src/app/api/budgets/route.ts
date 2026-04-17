import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentMonth, getMonthDateRange } from '@/lib/utils/date'
import { CATEGORIES } from '@/lib/constants'
import type { Category } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: member } = await supabase
      .from('workspace_members')
      .select('workspace_id')
      .eq('user_id', user.id)
      .maybeSingle()
    if (!member) return NextResponse.json({ error: 'No workspace' }, { status: 404 })

    const { searchParams } = new URL(request.url)
    const month = searchParams.get('month') ?? getCurrentMonth()
    const { from, to } = getMonthDateRange(month)

    const { data: budgets } = await supabase
      .from('budgets')
      .select('*')
      .eq('workspace_id', member.workspace_id)
      .eq('month', month)

    const { data: transactions } = await supabase
      .from('transactions')
      .select('category, amount')
      .eq('workspace_id', member.workspace_id)
      .eq('type', 'expense')
      .gte('date', from)
      .lte('date', to)

    const spendByCategory: Record<string, number> = {}
    for (const tx of transactions ?? []) {
      spendByCategory[tx.category] = (spendByCategory[tx.category] ?? 0) + Number(tx.amount)
    }

    const result = CATEGORIES.map((category: Category) => {
      const budget = budgets?.find((b) => b.category === category)
      return {
        category,
        monthly_limit: budget?.monthly_limit ?? null,
        budget_id: budget?.id ?? null,
        month,
        amount_spent: spendByCategory[category] ?? 0,
      }
    })

    return NextResponse.json({ budgets: result })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
