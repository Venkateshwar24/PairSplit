'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SignOutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSignOut() {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signout', {
        method: 'POST',
        credentials: 'include',
      })

      if (res.ok) {
        router.push('/login')
        router.refresh()
      }
    } catch (err) {
      console.error('Sign out failed:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleSignOut}
      disabled={loading}
      className="label-mono w-full bg-[#ef4444] px-4 py-3 font-semibold text-white hover:bg-[#dc2626] disabled:opacity-50 transition-all duration-200"
    >
      {loading ? 'Signing out…' : 'Sign Out'}
    </button>
  )
}
