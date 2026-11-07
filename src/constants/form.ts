import { LockIcon, TrendingUpIcon } from 'lucide-react'
import type { InterestTypeOption, LoanFormValues } from '@/types/form'
import type { RepaymentMethod } from '@/types/loan'

export const EMPTY_LOAN_FORM: LoanFormValues = {
  name: '',
  lender: '',
  principal: null,
  annualInterestType: 'fixed',
  fixedAnnualRate: null,
  primeSpread: null,
  repaymentMethod: 'amortizing',
  durationMonths: null,
  balloonAmount: null,
  prepaymentPenaltyType: 'none',
  prepaymentPenaltyValue: null,
  upfrontFees: null,
  notes: '',
}

export const INTEREST_TYPE_OPTIONS: readonly InterestTypeOption[] = [
  { value: 'fixed', icon: LockIcon, hint: 'שיעור קבוע לכל התקופה' },
  { value: 'prime', icon: TrendingUpIcon, hint: 'פריים ± מרווח' },
]

/** Maps an engine validation field to the form field that should show the error. */
export const ENGINE_FIELD_TO_FORM: Record<string, (values: LoanFormValues) => keyof LoanFormValues> = {
  principal: () => 'principal',
  annualRate: (v) => (v.annualInterestType === 'prime' ? 'primeSpread' : 'fixedAnnualRate'),
  durationMonths: () => 'durationMonths',
  repaymentMethod: () => 'repaymentMethod',
  balloonAmount: () => 'balloonAmount',
  upfrontFees: () => 'upfrontFees',
  prepaymentPenalty: () => 'prepaymentPenaltyValue',
}

/** Bar heights for the tiny sparkline that hints at each method's payment profile. */
export const REPAYMENT_METHOD_PROFILES: Record<RepaymentMethod, readonly number[]> = {
  amortizing: [5, 5, 5, 5, 5, 5],
  partial_balloon: [3, 3, 3, 3, 3, 10],
  full_balloon: [1.5, 1.5, 1.5, 1.5, 1.5, 14],
  equal_principal: [8, 7, 6, 5, 4, 3],
}
