'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Transaction } from '@/types'

interface Filters {
  owner?: 'me' | 'partner' | 'all'
  type?: 'income' | 'expense' | 'all'
  category?: string
  month?: string
}

export function useTransactions(filters: Filters = {}) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.owner && filters.owner !== 'all') params.set('owner', filters.owner)
      if (filters.type && filters.type !== 'all') params.set('type', filters.type)
      if (filters.category) params.set('category', filters.category)
      if (filters.month) params.set('month', filters.month)

      const res = await fetch(`/api/transactions?${params}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch transactions')
      const json = await res.json()
      setTransactions(json.transactions ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }, [filters.owner, filters.type, filters.category, filters.month])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  return { transactions, isLoading, error, mutate: fetchTransactions }
}
