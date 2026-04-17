import { createServiceClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import InviteAcceptPanel from '@/components/workspace/InviteAcceptPanel'

interface Props {
  params: Promise<{ code: string }>
}

export default async function InvitePage({ params }: Props) {
  const { code } = await params
  const serviceSupabase = await createServiceClient()

  const { data: invite } = await serviceSupabase
    .from('invites')
    .select('*, workspaces(household_name)')
    .eq('code', code)
    .maybeSingle()

  if (!invite) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0d0d0f] p-4">
        <div className="w-full max-w-md border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-8 text-center">
          <h1 className="text-3xl font-bold text-white">Invalid Invite</h1>
          <p className="mt-3 text-[#a0a0a6]">This invite link is not valid.</p>
        </div>
      </main>
    )
  }

  if (invite.status === 'accepted') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0d0d0f] p-4">
        <div className="w-full max-w-md border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-8 text-center">
          <h1 className="text-3xl font-bold text-white">Already Accepted</h1>
          <p className="mt-3 text-[#a0a0a6]">This invite has already been used.</p>
        </div>
      </main>
    )
  }

  const isExpired = new Date(invite.expires_at) < new Date()
  if (isExpired || invite.status === 'declined') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0d0d0f] p-4">
        <div className="w-full max-w-md border-2 border-dashed border-[#ef4444] bg-[#1a1a1d] p-8 text-center">
          <h1 className="text-3xl font-bold text-[#ef4444]">Invite Expired</h1>
          <p className="mt-3 text-[#a0a0a6]">
            This invite link has expired or been declined. Ask the workspace owner to send a new one.
          </p>
        </div>
      </main>
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0d0d0f] p-4">
      <div className="w-full max-w-md">
        <InviteAcceptPanel
          code={code}
          householdName={(invite.workspaces as { household_name: string })?.household_name}
          isLoggedIn={!!user}
        />
      </div>
    </main>
  )
}
