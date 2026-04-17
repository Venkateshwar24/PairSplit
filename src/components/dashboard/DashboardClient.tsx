'use client'

import { useState, useCallback } from 'react'
import { useRealtimeDashboard } from '@/hooks/useRealtimeDashboard'
import type { DashboardData } from '@/types'

interface Props {
  initialData: DashboardData
  workspaceId: string
}

export default function DashboardClient({ initialData, workspaceId }: Props) {
  const [data, setData] = useState<DashboardData>(initialData)

  const refresh = useCallback(async () => {
    const res = await fetch('/api/dashboard', { credentials: 'include' })
    if (res.ok) setData(await res.json())
  }, [])

  useRealtimeDashboard(workspaceId, refresh)

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="border-2 border-[#3a3a40] bg-[#1a1a1d] p-4 hover:border-[#4a4a50] transition-colors">
          <p className="label-mono text-xs text-[#7a7a80]">Expenses</p>
          <p className="mt-2 text-2xl font-bold text-[#ef4444]">₹{data.total_expenses.toLocaleString('en-IN')}</p>
        </div>
        <div className="border-2 border-[#3a3a40] bg-[#1a1a1d] p-4 hover:border-[#4a4a50] transition-colors">
          <p className="label-mono text-xs text-[#7a7a80]">Income</p>
          <p className="mt-2 text-2xl font-bold text-[#10b981]">₹{data.total_income.toLocaleString('en-IN')}</p>
        </div>
        <div className="border-2 border-[#3a3a40] bg-[#1a1a1d] p-4 hover:border-[#4a4a50] transition-colors">
          <p className="label-mono text-xs text-[#7a7a80]">Net Balance</p>
          <p className="mt-2 text-2xl font-bold text-[#3b82f6]">₹{data.net_balance.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Recent transactions */}
      <div className="border-2 border-[#3a3a40] bg-[#1a1a1d] p-4 hover:border-[#4a4a50] transition-colors">
        <h3 className="mb-4 text-xl font-bold text-white">Recent Transactions</h3>
        {data.recent_transactions.length === 0 ? (
          <p className="label-mono text-sm text-[#7a7a80]">No transactions this month.</p>
        ) : (
          <ul className="space-y-2">
            {data.recent_transactions.map((tx) => (
              <li key={tx.id} className="flex justify-between text-sm text-[#a0a0a6] hover:text-white transition-colors">
                <span>{tx.title}</span>
                <span className={tx.type === 'expense' ? 'text-[#ef4444]' : 'text-[#10b981]'}>
                  {tx.type === 'expense' ? '-' : '+'}₹{Number(tx.amount).toLocaleString('en-IN')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
