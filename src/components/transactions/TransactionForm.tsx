'use client'

import { useState } from 'react'
import type { Transaction, SplitType, SplitDetails, Category, PaymentMode, TransactionType } from '@/types'
import { CATEGORIES, PAYMENT_MODES } from '@/lib/constants'
import { todayAsDateString } from '@/lib/utils/date'
import SplitSelector from './SplitSelector'

interface Props {
  transaction?: Transaction
  onSuccess: () => void
  onCancel: () => void
}

const DEFAULT_SPLIT: SplitDetails = { type: 'personal' }

export default function TransactionForm({ transaction, onSuccess, onCancel }: Props) {
  const isEdit = !!transaction
  const [title, setTitle] = useState(transaction?.title ?? '')
  const [amount, setAmount] = useState(transaction?.amount?.toString() ?? '')
  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense')
  const [category, setCategory] = useState<Category>(transaction?.category ?? 'Food')
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(transaction?.payment_mode ?? 'UPI')
  const [date, setDate] = useState(transaction?.date ?? todayAsDateString())
  const [notes, setNotes] = useState(transaction?.notes ?? '')
  const [splitType, setSplitType] = useState<SplitType>(transaction?.split_type ?? 'personal')
  const [splitDetails, setSplitDetails] = useState<SplitDetails>(transaction?.split_details ?? DEFAULT_SPLIT)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleSplitChange(newType: SplitType, newDetails: SplitDetails) {
    setSplitType(newType)
    setSplitDetails(newDetails)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const body = {
      title,
      amount: parseFloat(amount),
      type,
      category,
      payment_mode: paymentMode,
      date,
      notes: notes || undefined,
      split_type: splitType,
      split_details: splitDetails,
    }

    const url = isEdit ? `/api/transactions/${transaction.id}` : '/api/transactions'
    const method = isEdit ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    })

    const json = await res.json()
    if (!res.ok) {
      setError(json.error ?? 'Failed to save transaction')
      setLoading(false)
      return
    }

    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="label-mono mb-3 block">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="e.g. Grocery run"
          className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
        />
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <label className="label-mono mb-3 block">Amount (₹)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
          />
        </div>
        <div className="flex-1">
          <label className="label-mono mb-3 block">Type</label>
          <div className="flex border-2 border-[#3a3a40] overflow-hidden">
            {(['expense', 'income'] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  type === t ? 'bg-[#ff6b35] text-white' : 'bg-[#1a1a1d] text-[#a0a0a6] hover:bg-[#25252a]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <label className="label-mono mb-3 block">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="label-mono mb-3 block">Payment Mode</label>
          <select
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
            className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
          >
            {PAYMENT_MODES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label-mono mb-3 block">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
        />
      </div>

      <SplitSelector
        splitType={splitType}
        splitDetails={splitDetails}
        amount={parseFloat(amount) || 0}
        onChange={handleSplitChange}
      />

      <div>
        <label className="label-mono mb-3 block">Notes <span className="text-[#7a7a80]">(optional)</span></label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-[#7a7a80] hover:border-[#4a4a50] focus:border-[#ff6b35] focus:outline-none"
        />
      </div>

      {error && (
        <div className="border-l-4 border-[#ef4444] bg-[#7f1d1d]/20 px-4 py-3 text-sm text-[#fca5a5]">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="label-mono flex-1 border-2 border-[#3a3a40] bg-[#25252a] px-4 py-3 font-semibold text-white hover:border-[#4a4a50] transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="label-mono flex-1 bg-[#ff6b35] px-4 py-3 font-semibold text-white hover:bg-[#ff5c1f] disabled:opacity-50 transition-all duration-200"
        >
          {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Transaction'}
        </button>
      </div>
    </form>
  )
}
