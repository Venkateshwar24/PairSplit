'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SignupForm() {
  const router = useRouter()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password, display_name: displayName }),
    })

    const json = await res.json()
    if (!res.ok) {
      setError(json.error ?? 'Sign up failed')
      setLoading(false)
      return
    }

    router.push('/onboarding')
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="label-mono mb-3 block">Your Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            placeholder="e.g. Riya"
            className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
          />
        </div>
        <div>
          <label className="label-mono mb-3 block">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
          />
        </div>
        <div>
          <label className="label-mono mb-3 block">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            placeholder="Min 8 characters"
            className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
          />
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
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="text-center text-sm text-[#a0a0a6]">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-[#ff6b35] hover:text-[#ff5c1f] transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  )
}
