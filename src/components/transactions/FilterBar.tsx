'use client'

import { CATEGORIES } from '@/lib/constants'

interface Filters {
  owner: 'me' | 'partner' | 'all'
  type: 'income' | 'expense' | 'all'
  category: string
}

interface Props {
  filters: Filters
  onChange: (filters: Filters) => void
}

export default function FilterBar({ filters, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      <select
        value={filters.owner}
        onChange={(e) => onChange({ ...filters, owner: e.target.value as Filters['owner'] })}
        className="border-2 border-[#3a3a40] bg-[#1a1a1d] px-3 py-2 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
      >
        <option value="all">All members</option>
        <option value="me">Mine</option>
        <option value="partner">Partner</option>
      </select>

      <select
        value={filters.type}
        onChange={(e) => onChange({ ...filters, type: e.target.value as Filters['type'] })}
        className="border-2 border-[#3a3a40] bg-[#1a1a1d] px-3 py-2 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
      >
        <option value="all">All types</option>
        <option value="expense">Expenses</option>
        <option value="income">Income</option>
      </select>

      <select
        value={filters.category}
        onChange={(e) => onChange({ ...filters, category: e.target.value })}
        className="border-2 border-[#3a3a40] bg-[#1a1a1d] px-3 py-2 text-sm text-white focus:border-[#ff6b35] focus:outline-none"
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
    </div>
  )
}
