import type { LucideIcon } from 'lucide-react'
import type { InterestType, PrepaymentPenaltyType, RepaymentMethod } from '@/types/loan'

/** Draft loan form state: numeric fields may be empty (null) while the user types. */
export interface LoanFormValues {
  name: string
  lender: string
  principal: number | null
  annualInterestType: InterestType
  fixedAnnualRate: number | null
  primeSpread: number | null
  repaymentMethod: RepaymentMethod
  durationMonths: number | null
  balloonAmount: number | null
  prepaymentPenaltyType: PrepaymentPenaltyType
  prepaymentPenaltyValue: number | null
  upfrontFees: number | null
  notes: string
}

export interface InterestTypeOption {
  value: InterestType
  icon: LucideIcon
  hint: string
}
