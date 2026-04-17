'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      const json = await res.json()
      setError(json.error ?? 'Sign in failed')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  async function handleGoogle() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email field */}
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

        {/* Password field */}
        <div>
          <label className="label-mono mb-3 block">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
          />
        </div>

        {/* Error message */}
        {error && (
          <div className="border-l-4 border-[#ef4444] bg-[#7f1d1d]/20 px-4 py-3 text-sm text-[#fca5a5]">
            {error}
          </div>
        )}

        {/* Sign in button */}
        <button
          type="submit"
          disabled={loading}
          className="label-mono w-full bg-[#ff6b35] px-4 py-3 font-semibold text-white hover:bg-[#ff5c1f] disabled:opacity-50 transition-all duration-200"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 border-t border-dashed border-[#4a4a50]" />
        <span className="label-mono">or</span>
        <div className="flex-1 border-t border-dashed border-[#4a4a50]" />
      </div>

      {/* Google button */}
      <button
        onClick={handleGoogle}
        className="label-mono w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 font-semibold text-white hover:border-[#ff6b35] hover:bg-[#1a1a1d] transition-all duration-200"
      >
        Continue with Google
      </button>

      {/* Sign up link */}
      <p className="text-center text-sm text-[#a0a0a6]">
        No account?{' '}
        <Link href="/signup" className="font-semibold text-[#ff6b35] hover:text-[#ff5c1f] transition-colors">
          Sign up
        </Link>
      </p>
    </div>
  )
}
