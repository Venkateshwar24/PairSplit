'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Props {
  code: string
  householdName: string
  isLoggedIn: boolean
}

export default function InviteAcceptPanel({ code, householdName, isLoggedIn }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function accept() {
    setLoading(true)
    setError('')
    const res = await fetch('/api/workspace/invite/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ code }),
    })
    const json = await res.json()
    if (!res.ok) {
      setError(json.error ?? 'Failed to accept invite')
      setLoading(false)
      return
    }
    router.push('/dashboard')
    router.refresh()
  }

  async function decline() {
    await fetch('/api/workspace/invite/decline', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ code }),
    })
    router.push('/')
  }

  if (!isLoggedIn) {
    return (
      <div className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-8 text-center space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">You&apos;re invited!</h1>
          <p className="mt-3 text-[#a0a0a6]">
            Join <span className="font-semibold text-white">{householdName}</span> on PairSplit.
          </p>
        </div>
        <div className="space-y-3">
          <Link
            href={`/signup?next=/invite/${code}`}
            className="label-mono block w-full bg-[#ff6b35] px-4 py-3 font-semibold text-white hover:bg-[#ff5c1f] transition-colors"
          >
            Create Account & Join
          </Link>
          <Link
            href={`/login?next=/invite/${code}`}
            className="label-mono block w-full border-2 border-[#3a3a40] bg-[#25252a] px-4 py-3 font-semibold text-white hover:border-[#ff6b35] transition-colors"
          >
            Sign In & Join
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-8 text-center space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">You&apos;re invited!</h1>
        <p className="mt-3 text-[#a0a0a6]">
          Join <span className="font-semibold text-white">{householdName}</span> on PairSplit.
        </p>
      </div>
      {error && (
        <div className="border-l-4 border-[#ef4444] bg-[#7f1d1d]/20 px-4 py-3 text-sm text-[#fca5a5]">
          {error}
        </div>
      )}
      <div className="flex gap-3">
        <button
          onClick={decline}
          className="label-mono flex-1 border-2 border-[#3a3a40] bg-[#25252a] px-4 py-3 font-semibold text-white hover:border-[#4a4a50] transition-colors"
        >
          Decline
        </button>
        <button
          onClick={accept}
          disabled={loading}
          className="label-mono flex-1 bg-[#ff6b35] px-4 py-3 font-semibold text-white hover:bg-[#ff5c1f] disabled:opacity-50 transition-all duration-200"
        >
          {loading ? 'Joining…' : 'Accept & Join'}
        </button>
      </div>
    </div>
  )
}
