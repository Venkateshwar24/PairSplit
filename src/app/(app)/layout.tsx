import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/layout/Sidebar'
import BottomNav from '@/components/layout/BottomNav'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Each individual page handles its own /onboarding redirect if needed.
  // The layout only enforces authentication.
  return (
    <div className="flex min-h-screen bg-[#0d0d0f]">
      <Sidebar />
      <main className="flex-1 pb-16 md:pb-0 md:pl-64">
        <div className="mx-auto max-w-4xl p-4 md:p-6">{children}</div>
      </main>
      <BottomNav />
    </div>
  )
}
