import { useMemo } from 'react'
import { calculateLoanInput } from '@/lib/loan-calculations'
import type { LoanWithOutcome } from '@/types/calculation'
import type { Loan } from '@/types/loan'

export const useLoanCalculations = (loans: Loan[] | null, primeRate: number | null): LoanWithOutcome[] =>
  useMemo(() => (loans ?? []).map((loan) => ({ loan, outcome: calculateLoanInput(loan, primeRate) })), [loans, primeRate])
