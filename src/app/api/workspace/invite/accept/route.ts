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

    // Look up invite by code (service role bypasses RLS)
    const { data: invite } = await serviceSupabase
      .from('invites')
      .select('*')
      .eq('code', code)
      .maybeSingle()

    if (!invite) return NextResponse.json({ error: 'Invalid invite code' }, { status: 404 })

    if (invite.status === 'accepted') {
      return NextResponse.json({ error: 'Invite already accepted' }, { status: 409 })
    }
    if (invite.status === 'declined' || new Date(invite.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Invite expired or declined' }, { status: 410 })
    }

    // Check invitee doesn't already belong to a workspace
    const { data: existingMember } = await serviceSupabase
      .from('workspace_members')
      .select('workspace_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (existingMember) {
      return NextResponse.json({ error: 'You already belong to a workspace' }, { status: 409 })
    }

    // Add as partner
    const { error: memberError } = await serviceSupabase.from('workspace_members').insert({
      workspace_id: invite.workspace_id,
      user_id: user.id,
      role: 'partner',
    })
    if (memberError) throw memberError

    // Mark invite as accepted
    await serviceSupabase.from('invites').update({ status: 'accepted' }).eq('id', invite.id)

    const { data: workspace } = await serviceSupabase
      .from('workspaces')
      .select('*')
      .eq('id', invite.workspace_id)
      .single()

    return NextResponse.json({ workspace }, { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
