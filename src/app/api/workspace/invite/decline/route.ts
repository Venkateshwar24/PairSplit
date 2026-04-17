import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { acceptInviteSchema } from '@/lib/validations/workspace'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const result = acceptInviteSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 })
    }

    const { code } = result.data
    const serviceSupabase = await createServiceClient()

    const { data: invite } = await serviceSupabase
      .from('invites')
      .select('id, status, expires_at')
      .eq('code', code)
      .maybeSingle()

    if (!invite) return NextResponse.json({ error: 'Invalid invite code' }, { status: 404 })
    if (invite.status !== 'pending') {
      return NextResponse.json({ error: 'Invite is no longer pending' }, { status: 409 })
    }

    await serviceSupabase.from('invites').update({ status: 'declined' }).eq('id', invite.id)

    return NextResponse.json({ message: 'Invite declined' }, { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
