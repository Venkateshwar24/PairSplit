import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import InvitePanel from '@/components/workspace/InvitePanel'
import SignOutButton from '@/components/auth/SignOutButton'

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('workspace_members')
    .select('workspace_id, role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!member) redirect('/onboarding')

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('*')
    .eq('id', member.workspace_id)
    .single()

  const { data: members } = await supabase
    .from('workspace_members')
    .select('user_id, role')
    .eq('workspace_id', member.workspace_id)

  const partnerMember = members?.find((m) => m.user_id !== user.id)

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Settings</h1>

      <section className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-6">
        <h2 className="mb-6 text-2xl font-bold text-white">Household</h2>
        <div className="space-y-3">
          <p className="text-[#a0a0a6]">
            <span className="label-mono font-semibold text-white">Name: </span>{workspace?.household_name}
          </p>
          <p className="text-[#a0a0a6]">
            <span className="label-mono font-semibold text-white">Currency: </span>{workspace?.currency}
          </p>
          <p className="text-[#a0a0a6]">
            <span className="label-mono font-semibold text-white">Timezone: </span>{workspace?.timezone}
          </p>
        </div>
      </section>

      <InvitePanel
        workspaceId={member.workspace_id}
        isOwner={member.role === 'owner'}
        hasPartner={!!partnerMember}
      />

      <section className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-6">
        <h2 className="mb-6 text-2xl font-bold text-white">Account</h2>
        <SignOutButton />
      </section>
    </div>
  )
}
