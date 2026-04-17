'use client'

import { useState } from 'react'
import { useTransactions } from '@/hooks/useTransactions'
import TransactionCard from './TransactionCard'
import TransactionForm from './TransactionForm'
import FilterBar from './FilterBar'
import type { Transaction } from '@/types'

interface Props {
  workspaceId: string
  currentUserId: string
}

interface Filters {
  owner: 'me' | 'partner' | 'all'
  type: 'income' | 'expense' | 'all'
  category: string
}

export default function TransactionsClient({ currentUserId }: Props) {
  const [filters, setFilters] = useState<Filters>({ owner: 'all', type: 'all', category: '' })
  const [showForm, setShowForm] = useState(false)
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null)

  const { transactions, isLoading, mutate } = useTransactions(filters)

  function handleCardClick(tx: Transaction) {
    if (tx.owner_id === currentUserId) {
      setEditTransaction(tx)
    }
  }

  async function handleDelete(tx: Transaction) {
    if (!confirm('Delete this transaction?')) return
    await fetch(`/api/transactions/${tx.id}`, { method: 'DELETE', credentials: 'include' })
    mutate()
  }

  function handleFormSuccess() {
    setShowForm(false)
    setEditTransaction(null)
    mutate()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <FilterBar filters={filters} onChange={setFilters} />
        <button
          onClick={() => setShowForm(true)}
          className="label-mono flex-shrink-0 bg-[#ff6b35] px-4 py-2 font-semibold text-white hover:bg-[#ff5c1f] transition-colors"
        >
          + Add Transaction
        </button>
      </div>

      {(showForm || editTransaction) && (
        <div className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-6">
          <h2 className="mb-6 text-2xl font-bold text-white">
            {editTransaction ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <TransactionForm
            transaction={editTransaction ?? undefined}
            onSuccess={handleFormSuccess}
            onCancel={() => { setShowForm(false); setEditTransaction(null) }}
          />
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 animate-pulse border-2 border-[#3a3a40] bg-[#25252a]" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-8 text-center space-y-4">
          <p className="label-mono text-[#7a7a80]">No transactions found.</p>
          <button
            onClick={() => setShowForm(true)}
            className="label-mono text-sm text-[#ff6b35] hover:text-[#ff5c1f] transition-colors"
          >
            Add your first transaction
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div key={tx.id} className="group relative">
              <TransactionCard
                transaction={tx}
                isOwner={tx.owner_id === currentUserId}
                onClick={() => handleCardClick(tx)}
              />
              {tx.owner_id === currentUserId && (
                <button
                  onClick={() => handleDelete(tx)}
                  className="label-mono absolute right-3 top-3 hidden rounded bg-[#ef4444]/20 px-2 py-1 text-xs text-[#ef4444] hover:bg-[#ef4444]/30 group-hover:block transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
