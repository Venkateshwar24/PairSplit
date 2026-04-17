'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Category } from '@/types'

export interface BudgetItem {
  category: Category
  monthly_limit: number | null
  budget_id: string | null
  month: string
  amount_spent: number
}

export function useBudgets(month?: string) {
  const [budgets, setBudgets] = useState<BudgetItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBudgets = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = month ? `?month=${month}` : ''
      const res = await fetch(`/api/budgets${params}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch budgets')
      const json = await res.json()
      setBudgets(json.budgets ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }, [month])

  useEffect(() => {
    fetchBudgets()
  }, [fetchBudgets])

  return { budgets, isLoading, error, mutate: fetchBudgets }
}
