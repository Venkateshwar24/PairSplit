'use client'

import { useState } from 'react'
import { useBudgets } from '@/hooks/useBudgets'
import { CATEGORY_EMOJI } from '@/lib/constants'
import type { Category } from '@/types'

interface Props {
  workspaceId: string
}

export default function BudgetsClient({ workspaceId: _ }: Props) {
  const { budgets, isLoading, mutate } = useBudgets()
  const [editing, setEditing] = useState<Category | null>(null)
  const [inputValue, setInputValue] = useState('')

  async function saveBudget(category: Category) {
    const limit = parseFloat(inputValue)
    if (!limit || limit <= 0) return
    await fetch(`/api/budgets/${category}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ monthly_limit: limit }),
    })
    setEditing(null)
    mutate()
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-16 animate-pulse border-2 border-[#3a3a40] bg-[#25252a]" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {budgets.map((b) => {
        const pct = b.monthly_limit ? Math.min((b.amount_spent / b.monthly_limit) * 100, 100) : 0
        const isOver = b.monthly_limit !== null && b.amount_spent > b.monthly_limit
        const isNear = !isOver && pct >= 90

        return (
          <div key={b.category} className="border-2 border-[#3a3a40] bg-[#1a1a1d] p-4 hover:border-[#4a4a50] transition-colors">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 w-32 flex-shrink-0">
                <span>{CATEGORY_EMOJI[b.category as Category]}</span>
                <span className="text-sm font-medium text-white">{b.category}</span>
              </div>

              <div className="flex-1">
                {b.monthly_limit !== null ? (
                  <>
                    <div className="label-mono mb-2 flex justify-between text-xs text-[#7a7a80]">
                      <span>₹{b.amount_spent.toLocaleString('en-IN')} spent</span>
                      <span className={isOver ? 'text-[#ef4444] font-medium' : 'text-[#10b981]'}>
                        {isOver
                          ? `-₹${(b.amount_spent - b.monthly_limit).toLocaleString('en-IN')} over`
                          : `₹${(b.monthly_limit - b.amount_spent).toLocaleString('en-IN')} left`}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden bg-[#25252a] border border-[#3a3a40]">
                      <div
                        className={`h-full transition-all ${
                          isOver || isNear ? 'bg-[#ef4444]' : 'bg-[#ff6b35]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <p className="label-mono text-xs text-[#7a7a80]">No budget set</p>
                )}
              </div>

              <div className="w-32 flex-shrink-0 text-right">
                {editing === b.category ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      autoFocus
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      className="w-20 border-2 border-[#3a3a40] bg-[#25252a] px-2 py-1 text-xs text-white focus:border-[#ff6b35] focus:outline-none"
                      placeholder="₹"
                    />
                    <button
                      onClick={() => saveBudget(b.category as Category)}
                      className="label-mono bg-[#ff6b35] px-2 py-1 text-xs font-semibold text-white hover:bg-[#ff5c1f] transition-colors"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditing(b.category as Category)
                      setInputValue(b.monthly_limit?.toString() ?? '')
                    }}
                    className="label-mono text-xs text-[#ff6b35] hover:text-[#ff5c1f] transition-colors"
                  >
                    {b.monthly_limit ? `₹${b.monthly_limit.toLocaleString('en-IN')}` : 'Set Budget'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
