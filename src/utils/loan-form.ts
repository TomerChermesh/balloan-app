import { MAX_TEXT_LENGTH } from '@/constants/loan'
import { effectiveBalloon, loanInputToTerms, roundToAgorot } from '@/lib/loan-calculations'
import type { LoanTerms } from '@/types/calculation'
import type { LoanFormValues } from '@/types/form'
import type { Loan, LoanInput } from '@/types/loan'

export const loanToFormValues = (loan: LoanInput): LoanFormValues => ({
  name: loan.name,
  lender: loan.lender,
  principal: loan.principal,
  annualInterestType: loan.annualInterestType,
  fixedAnnualRate: loan.fixedAnnualRate,
  primeSpread: loan.primeSpread,
  repaymentMethod: loan.repaymentMethod,
  durationMonths: loan.durationMonths,
  balloonAmount: loan.repaymentMethod === 'partial_balloon' ? loan.balloonAmount : null,
  prepaymentPenaltyType: loan.prepaymentPenaltyType,
  prepaymentPenaltyValue: loan.prepaymentPenaltyType === 'none' ? null : loan.prepaymentPenaltyValue,
  upfrontFees: loan.upfrontFees || null,
  notes: loan.notes,
})

export const duplicateLoanValues = (loan: Loan): LoanInput => {
  const { id: _id, createdAt: _c, updatedAt: _u, ...input } = loan
  return { ...input, name: `${loan.name} (עותק)`.slice(0, MAX_TEXT_LENGTH) }
}

/**
 * Converts draft values into a clean LoanInput, dropping values that don't apply to the selected
 * interest type / repayment method so stale draft values are never persisted.
 */
export const formValuesToLoanInput = (v: LoanFormValues): LoanInput => {
  const principal = roundToAgorot(v.principal ?? 0)
  const isPrime = v.annualInterestType === 'prime'
  return {
    name: v.name.trim(),
    lender: v.lender.trim(),
    principal,
    annualInterestType: v.annualInterestType,
    fixedAnnualRate: isPrime ? null : (v.fixedAnnualRate ?? 0),
    primeSpread: isPrime ? (v.primeSpread ?? 0) : null,
    repaymentMethod: v.repaymentMethod,
    durationMonths: v.durationMonths ?? 0,
    balloonAmount: roundToAgorot(effectiveBalloon(v.repaymentMethod, principal, v.balloonAmount ?? 0)),
    prepaymentPenaltyType: v.prepaymentPenaltyType,
    prepaymentPenaltyValue: v.prepaymentPenaltyType === 'none' ? 0 : (v.prepaymentPenaltyValue ?? 0),
    upfrontFees: roundToAgorot(v.upfrontFees ?? 0),
    notes: v.notes.trim(),
  }
}

export const formValuesToTerms = (v: LoanFormValues, primeRate: number): LoanTerms => loanInputToTerms(formValuesToLoanInput(v), primeRate)
