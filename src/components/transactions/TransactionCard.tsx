import type { Transaction } from '@/types'
import { formatINR } from '@/lib/utils/currency'
import { toDisplayDate } from '@/lib/utils/date'
import { CATEGORY_EMOJI, SPLIT_TYPE_LABELS } from '@/lib/constants'

interface Props {
  transaction: Transaction
  isOwner: boolean
  onClick: () => void
}

export default function TransactionCard({ transaction, isOwner, onClick }: Props) {
  const isExpense = transaction.type === 'expense'

  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-4 border-2 border-[#3a3a40] bg-[#1a1a1d] p-4 transition-colors hover:border-[#4a4a50] text-left"
    >
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#25252a] text-xl">
        {CATEGORY_EMOJI[transaction.category]}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-white">{transaction.title}</p>
          {!isOwner && (
            <span className="label-mono rounded bg-[#8b5cf6]/20 px-1.5 py-0.5 text-xs text-[#d8b4fe]">
              Partner
            </span>
          )}
        </div>
        <div className="label-mono mt-0.5 flex items-center gap-2 text-xs text-[#7a7a80]">
          <span>{transaction.category}</span>
          <span>·</span>
          <span>{transaction.payment_mode}</span>
          <span>·</span>
          <span>{SPLIT_TYPE_LABELS[transaction.split_type]}</span>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-semibold ${isExpense ? 'text-[#ef4444]' : 'text-[#10b981]'}`}>
          {isExpense ? '-' : '+'}{formatINR(transaction.amount)}
        </p>
        <p className="label-mono mt-0.5 text-xs text-[#7a7a80]">{toDisplayDate(transaction.date)}</p>
      </div>
    </button>
  )
}
