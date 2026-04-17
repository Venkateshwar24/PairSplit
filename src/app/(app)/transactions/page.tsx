import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TransactionsClient from '@/components/transactions/TransactionsClient'

export default async function TransactionsPage() {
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

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-white">Transactions</h1>
      <TransactionsClient
        workspaceId={member.workspace_id}
        currentUserId={user.id}
      />
    </div>
  )
}
