import type { LoanCalculationOutcome } from '@/types/calculation'
import type { LoanInput } from '@/types/loan'
import { loanInputToTerms } from './rates'
import { calculateLoan } from './schedule'
import { validateLoanTerms } from './validation'

/** Calculates a saved/draft loan without throwing. Prime-linked loans need an explicit prime rate assumption. */
export const calculateLoanInput = (loan: LoanInput, primeRate: number | null): LoanCalculationOutcome => {
  if (loan.annualInterestType === 'prime' && (primeRate === null || !Number.isFinite(primeRate))) {
    return { status: 'missing-prime' }
  }
  const terms = loanInputToTerms(loan, primeRate ?? 0)
  const issues = validateLoanTerms(terms)
  if (issues.length > 0) return { status: 'invalid', issues }
  return { status: 'ok', calculation: calculateLoan(terms) }
}
