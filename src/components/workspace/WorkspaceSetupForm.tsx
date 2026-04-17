'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { DEFAULT_CURRENCY, DEFAULT_TIMEZONE } from '@/lib/constants'

export default function WorkspaceSetupForm() {
  const router = useRouter()
  const [householdName, setHouseholdName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        household_name: householdName,
        currency: DEFAULT_CURRENCY,
        timezone: DEFAULT_TIMEZONE,
      }),
    })

    const json = await res.json()
    if (!res.ok) {
      setError(json.error ?? 'Failed to create workspace')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="label-mono mb-3 block">Household Name</label>
          <input
            type="text"
            value={householdName}
            onChange={(e) => setHouseholdName(e.target.value)}
            required
            placeholder="e.g. Riya & Arjun's Home"
            className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
          />
        </div>
        <div className="rounded border-l-4 border-[#3b82f6] bg-[#1e3a8a]/20 px-4 py-3 text-sm text-[#93c5fd]">
          <p className="font-medium">Currency: INR (₹)</p>
          <p>Timezone: Asia/Kolkata (IST)</p>
        </div>
        {error && (
          <div className="border-l-4 border-[#ef4444] bg-[#7f1d1d]/20 px-4 py-3 text-sm text-[#fca5a5]">
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="label-mono w-full bg-[#ff6b35] px-4 py-3 font-semibold text-white hover:bg-[#ff5c1f] disabled:opacity-50 transition-all duration-200"
        >
          {loading ? 'Creating…' : 'Create Workspace'}
        </button>
      </form>
    </div>
  )
}
