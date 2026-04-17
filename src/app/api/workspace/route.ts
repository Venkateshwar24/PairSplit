import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { createWorkspaceSchema } from '@/lib/validations/workspace'

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: member } = await supabase
      .from('workspace_members')
      .select('workspace_id, role')
      .eq('user_id', user.id)
      .maybeSingle()

    if (!member) return NextResponse.json({ error: 'No workspace found' }, { status: 404 })

    const { data: workspace } = await supabase
      .from('workspaces')
      .select('*')
      .eq('id', member.workspace_id)
      .single()

    const { data: members } = await supabase
      .from('workspace_members')
      .select('user_id, role')
      .eq('workspace_id', member.workspace_id)

    const partnerUserId = members?.find((m) => m.user_id !== user.id)?.user_id

    let partner = null
    if (partnerUserId) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, display_name, avatar_url')
        .eq('id', partnerUserId)
        .single()
      partner = profile
    }

    return NextResponse.json({ workspace, partner, role: member.role })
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

    // Check user doesn't already have a workspace
    const { data: existing } = await supabase
      .from('workspace_members')
      .select('workspace_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ error: 'You already have a workspace' }, { status: 409 })
    }

    const body = await request.json()
    const result = createWorkspaceSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 })
    }

    const { household_name, currency, timezone } = result.data

    // Use service role key for both workspace and member inserts (bypasses RLS)
    const serviceSupabase = await createServiceClient()

    const { data: workspace, error: wsError } = await serviceSupabase
      .from('workspaces')
      .insert({ household_name, currency, timezone, owner_id: user.id })
      .select()
      .single()

    if (wsError) throw wsError

    const { error: memberError } = await serviceSupabase.from('workspace_members').insert({
      workspace_id: workspace.id,
      user_id: user.id,
      role: 'owner',
    })

    if (memberError) throw memberError

    return NextResponse.json({ workspace }, { status: 201 })
  } catch (err) {
    console.error('POST /api/workspace error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
