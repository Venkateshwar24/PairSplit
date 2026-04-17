'use client'

import type { SplitType, SplitDetails } from '@/types'
import { SPLIT_TYPE_LABELS } from '@/lib/constants'
import { formatINR } from '@/lib/utils/currency'

interface Props {
  splitType: SplitType
  splitDetails: SplitDetails
  amount: number
  onChange: (type: SplitType, details: SplitDetails) => void
}

export default function SplitSelector({ splitType, splitDetails, amount, onChange }: Props) {
  function handleTypeChange(type: SplitType) {
    onChange(type, { type })
  }

  return (
    <div className="space-y-4">
      <label className="label-mono block">Split</label>
      <div className="grid grid-cols-2 gap-2">
        {(['personal', 'equal', 'percentage', 'amount'] as SplitType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleTypeChange(t)}
            className={`border-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
              splitType === t
                ? 'border-[#ff6b35] bg-[#ff6b35]/10 text-[#ff6b35]'
                : 'border-[#3a3a40] text-[#a0a0a6] hover:border-[#4a4a50]'
            }`}
          >
            {SPLIT_TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {splitType === 'equal' && amount > 0 && (
        <p className="text-xs text-[#7a7a80]">
          Each pays {formatINR(amount / 2)}
        </p>
      )}

      {splitType === 'percentage' && (
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="label-mono mb-2 block text-xs">Your %</label>
            <input
              type="number"
              min="0"
              max="100"
              value={splitDetails.owner_share ?? 50}
              onChange={(e) => {
                const ownerPct = Number(e.target.value)
                onChange('percentage', { type: 'percentage', owner_share: ownerPct, partner_share: 100 - ownerPct })
              }}
              className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-3 py-2 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
            />
          </div>
          <div className="flex-1">
            <label className="label-mono mb-2 block text-xs">Partner %</label>
            <input
              type="number"
              min="0"
              max="100"
              value={splitDetails.partner_share ?? 50}
              onChange={(e) => {
                const partnerPct = Number(e.target.value)
                onChange('percentage', { type: 'percentage', owner_share: 100 - partnerPct, partner_share: partnerPct })
              }}
              className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-3 py-2 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
            />
          </div>
        </div>
      )}

      {splitType === 'amount' && (
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="label-mono mb-2 block text-xs">Your Amount (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={splitDetails.owner_share ?? ''}
              onChange={(e) => {
                const ownerAmt = Number(e.target.value)
                onChange('amount', { type: 'amount', owner_share: ownerAmt, partner_share: Math.max(0, amount - ownerAmt) })
              }}
              className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-3 py-2 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
            />
          </div>
          <div className="flex-1">
            <label className="label-mono mb-2 block text-xs">Partner Amount (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={splitDetails.partner_share ?? ''}
              onChange={(e) => {
                const partnerAmt = Number(e.target.value)
                onChange('amount', { type: 'amount', owner_share: Math.max(0, amount - partnerAmt), partner_share: partnerAmt })
              }}
              className="w-full border-2 border-[#3a3a40] bg-[#1a1a1d] px-3 py-2 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  )
}
