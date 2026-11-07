import type { INTEREST_TYPES, PREPAYMENT_PENALTY_TYPES, REPAYMENT_METHODS } from '@/constants/loan'

export type InterestType = (typeof INTEREST_TYPES)[number]

export type RepaymentMethod = (typeof REPAYMENT_METHODS)[number]

export type PrepaymentPenaltyType = (typeof PREPAYMENT_PENALTY_TYPES)[number]

/** User-entered loan parameters, as persisted in Firestore. Rates are in percentage points (6.1 = 6.1%). */
export interface LoanInput {
  name: string
  lender: string
  principal: number
  annualInterestType: InterestType
  /** Set only when annualInterestType === 'fixed'. */
  fixedAnnualRate: number | null
  /** Set only when annualInterestType === 'prime'. May be negative. */
  primeSpread: number | null
  repaymentMethod: RepaymentMethod
  durationMonths: number
  /** 0 for amortizing / equal principal, equals principal for full balloon. */
  balloonAmount: number
  prepaymentPenaltyType: PrepaymentPenaltyType
  prepaymentPenaltyValue: number
  upfrontFees: number
  notes: string
}

export interface Loan extends LoanInput {
  id: string
  createdAt: Date | null
  updatedAt: Date | null
}

export interface LoanActions {
  /** Resolves to the new loan id, or undefined if the action failed or was already in flight. */
  duplicate: (loan: Loan) => Promise<string | undefined>
  remove: (loan: Loan) => Promise<boolean | undefined>
  pendingId: string | null
}
