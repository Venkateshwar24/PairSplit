import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateTransactionSchema } from '@/lib/validations/transaction'

interface Params {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Verify ownership
    const { data: existing } = await supabase
      .from('transactions')
      .select('owner_id')
      .eq('id', id)
      .maybeSingle()

    if (!existing) return NextResponse.json({ error: 'Transaction not found' }, { status: 404 })
    if (existing.owner_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden: you can only edit your own transactions' }, { status: 403 })
    }

    const body = await request.json()
    const result = updateTransactionSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 })
    }

    const { data: transaction, error } = await supabase
      .from('transactions')
      .update(result.data)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ transaction })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: existing } = await supabase
      .from('transactions')
      .select('owner_id')
      .eq('id', id)
      .maybeSingle()

    if (!existing) return NextResponse.json({ error: 'Transaction not found' }, { status: 404 })
    if (existing.owner_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden: you can only delete your own transactions' }, { status: 403 })
    }

    const { error } = await supabase.from('transactions').delete().eq('id', id)
    if (error) throw error

    return new NextResponse(null, { status: 204 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
