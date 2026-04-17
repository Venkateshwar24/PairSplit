import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import WorkspaceSetupForm from '@/components/workspace/WorkspaceSetupForm'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (member) redirect('/dashboard')

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0d0d0f] p-4">
      <div className="w-full max-w-md">
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-bold text-white">Set up your household</h1>
          <p className="mt-3 text-[#a0a0a6]">
            Create a shared workspace for you and your partner.
          </p>
        </div>
        <div className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-8">
          <WorkspaceSetupForm />
        </div>
      </div>
    </main>
  )
}
