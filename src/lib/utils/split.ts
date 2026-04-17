import type { SplitDetails } from '@/types'

export interface SplitResult {
  ownerAmount: number
  partnerAmount: number
}

export function calculateSplit(amount: number, splitDetails: SplitDetails): SplitResult {
  switch (splitDetails.type) {
    case 'personal':
      return { ownerAmount: amount, partnerAmount: 0 }
    case 'equal':
      return { ownerAmount: amount / 2, partnerAmount: amount / 2 }
    case 'percentage': {
      const ownerPct = (splitDetails.owner_share ?? 50) / 100
      return {
        ownerAmount: Math.round(amount * ownerPct * 100) / 100,
        partnerAmount: Math.round(amount * (1 - ownerPct) * 100) / 100,
      }
    }
    case 'amount':
      return {
        ownerAmount: splitDetails.owner_share ?? amount,
        partnerAmount: splitDetails.partner_share ?? 0,
      }
  }
}
