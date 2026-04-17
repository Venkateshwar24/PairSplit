import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { inviteSchema } from '@/lib/validations/workspace'
import { randomBytes } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const result = inviteSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 })
    }

    const { invited_email } = result.data

    // Confirm caller is workspace owner
    const { data: member } = await supabase
      .from('workspace_members')
      .select('workspace_id, role')
      .eq('user_id', user.id)
      .maybeSingle()

    if (!member) return NextResponse.json({ error: 'No workspace found' }, { status: 404 })
    if (member.role !== 'owner') {
      return NextResponse.json({ error: 'Only the workspace owner can invite' }, { status: 403 })
    }

    // Check no partner exists yet
    const { data: members } = await supabase
      .from('workspace_members')
      .select('user_id')
      .eq('workspace_id', member.workspace_id)

    if (members && members.length >= 2) {
      return NextResponse.json({ error: 'Workspace already has a partner' }, { status: 409 })
    }

    const code = randomBytes(4).toString('hex')
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString()

    const { data: invite, error: inviteError } = await supabase
      .from('invites')
      .insert({
        workspace_id: member.workspace_id,
        invited_email,
        code,
        status: 'pending',
        expires_at: expiresAt,
      })
      .select()
      .single()

    if (inviteError) throw inviteError

    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${code}`
    return NextResponse.json({ invite, invite_url: inviteUrl }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
