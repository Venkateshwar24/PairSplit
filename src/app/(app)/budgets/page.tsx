import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BudgetsClient from '@/components/budgets/BudgetsClient'

export default async function BudgetsPage() {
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

  if (!member) redirect('/onboarding')

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-white">Budgets</h1>
      <BudgetsClient workspaceId={member.workspace_id} />
    </div>
  )
}
