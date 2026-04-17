import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { setBudgetSchema } from '@/lib/validations/budget'
import { getCurrentMonth } from '@/lib/utils/date'
import { CATEGORIES } from '@/lib/constants'

interface Params {
  params: Promise<{ category: string }>
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { category } = await params

    if (!CATEGORIES.includes(category as never)) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
    }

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

    const body = await request.json()
    const result = setBudgetSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 })
    }

    const month = getCurrentMonth()
    const { data: budget, error } = await supabase
      .from('budgets')
      .upsert(
        {
          workspace_id: member.workspace_id,
          category,
          monthly_limit: result.data.monthly_limit,
          month,
        },
        { onConflict: 'workspace_id,category,month' }
      )
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ budget })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
