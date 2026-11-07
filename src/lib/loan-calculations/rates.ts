import type { LoanTerms } from '@/types/calculation'
import type { LoanInput, RepaymentMethod } from '@/types/loan'
import { roundRate } from './money'

/** Nominal monthly rate as a fraction: annualRate (percentage points) / 1200. */
export const monthlyRateFromAnnual = (annualRatePercent: number): number => {
  return annualRatePercent / 1200
}

/** effectiveAnnualRate = primeRate + primeSpread for prime-linked loans, constant for the whole term (v1). */
export const effectiveAnnualRate = (loan: Pick<LoanInput, 'annualInterestType' | 'fixedAnnualRate' | 'primeSpread'>, primeRate: number): number => {
  if (loan.annualInterestType === 'prime') {
    return roundRate(primeRate + (loan.primeSpread ?? NaN))
  }
  return roundRate(loan.fixedAnnualRate ?? NaN)
}

/** The balloon that actually applies for a repayment method, regardless of any stale draft value. */
export const effectiveBalloon = (method: RepaymentMethod, principal: number, balloonAmount: number | undefined): number => {
  switch (method) {
    case 'partial_balloon':
      return balloonAmount ?? 0
    case 'full_balloon':
      return principal
    case 'amortizing':
    case 'equal_principal':
      return 0
  }
}

export const loanInputToTerms = (loan: Pick<
    LoanInput,
    | 'principal'
    | 'annualInterestType'
    | 'fixedAnnualRate'
    | 'primeSpread'
    | 'repaymentMethod'
    | 'durationMonths'
    | 'balloonAmount'
    | 'upfrontFees'
    | 'prepaymentPenaltyType'
    | 'prepaymentPenaltyValue'
  >, primeRate: number): LoanTerms => {
  return {
    principal: loan.principal,
    annualRate: effectiveAnnualRate(loan, primeRate),
    durationMonths: loan.durationMonths,
    repaymentMethod: loan.repaymentMethod,
    balloonAmount: effectiveBalloon(loan.repaymentMethod, loan.principal, loan.balloonAmount),
    upfrontFees: loan.upfrontFees ?? 0,
    prepaymentPenalty: {
      type: loan.prepaymentPenaltyType,
      value: loan.prepaymentPenaltyType === 'none' ? 0 : loan.prepaymentPenaltyValue,
    },
  }
}
