import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createTransactionSchema } from '@/lib/validations/transaction'
import { getMonthDateRange, getCurrentMonth } from '@/lib/utils/date'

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
    const owner = searchParams.get('owner') // me | partner | all
    const type = searchParams.get('type') // income | expense | all
    const category = searchParams.get('category')
    const month = searchParams.get('month') ?? getCurrentMonth()
    const { from, to } = getMonthDateRange(month)
    const dateFrom = searchParams.get('date_from') ?? from
    const dateTo = searchParams.get('date_to') ?? to

    let query = supabase
      .from('transactions')
      .select('*')
      .eq('workspace_id', member.workspace_id)
      .gte('date', dateFrom)
      .lte('date', dateTo)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })

    if (owner === 'me') query = query.eq('owner_id', user.id)
    if (type && type !== 'all') query = query.eq('type', type)
    if (category) query = query.eq('category', category)

    const { data: transactions, error } = await query
    if (error) throw error

    return NextResponse.json({ transactions })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const result = createTransactionSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 })
    }

    const { data: transaction, error } = await supabase
      .from('transactions')
      .insert({
        ...result.data,
        workspace_id: member.workspace_id,
        owner_id: user.id, // always server-set
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ transaction }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
