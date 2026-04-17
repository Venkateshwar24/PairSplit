'use client'

import { useState } from 'react'

interface Props {
  workspaceId: string
  isOwner: boolean
  hasPartner: boolean
}

export default function InvitePanel({ isOwner, hasPartner }: Props) {
  const [email, setEmail] = useState('')
  const [inviteUrl, setInviteUrl] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setInviteUrl('')

    const res = await fetch('/api/workspace/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ invited_email: email }),
    })

    const json = await res.json()
    if (!res.ok) {
      setError(json.error ?? 'Failed to create invite')
      setLoading(false)
      return
    }

    setInviteUrl(json.invite_url)
    setLoading(false)
  }

  async function copyLink() {
    await navigator.clipboard.writeText(inviteUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-6">
      <h2 className="mb-6 text-2xl font-bold text-white">Partner</h2>

      {hasPartner ? (
        <div className="rounded border-l-4 border-[#10b981] bg-[#064e3b]/20 px-4 py-3 text-sm text-[#6ee7b7]">
          Partner connected ✓
        </div>
      ) : isOwner ? (
        <div className="space-y-6">
          <p className="text-sm text-[#a0a0a6]">
            Invite your partner to join. They will receive a link to accept.
          </p>
          <form onSubmit={handleInvite} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Partner's email"
              required
              className="w-full border-2 border-[#3a3a40] bg-[#25252a] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="label-mono w-full bg-[#ff6b35] px-4 py-3 font-semibold text-white hover:bg-[#ff5c1f] disabled:opacity-50 transition-all duration-200"
            >
              {loading ? 'Generating…' : 'Generate Invite Link'}
            </button>
          </form>

          {error && (
            <div className="border-l-4 border-[#ef4444] bg-[#7f1d1d]/20 px-4 py-3 text-sm text-[#fca5a5]">
              {error}
            </div>
          )}

          {inviteUrl && (
            <div className="space-y-2 rounded border-2 border-dashed border-[#4a4a50] bg-[#25252a] p-4">
              <p className="label-mono text-xs text-[#7a7a80]">Share this link (expires in 72 hours):</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 truncate border border-[#3a3a40] bg-[#0d0d0f] px-3 py-2 text-xs text-[#ff6b35] font-mono">
                  {inviteUrl}
                </code>
                <button
                  onClick={copyLink}
                  className="label-mono bg-[#ff6b35] px-3 py-2 text-xs font-semibold text-white hover:bg-[#ff5c1f] transition-colors"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded border-l-4 border-[#f59e0b] bg-[#78350f]/20 px-4 py-3 text-sm text-[#fcd34d]">
          Only the workspace owner can invite a partner.
        </div>
      )}
    </section>
  )
}
