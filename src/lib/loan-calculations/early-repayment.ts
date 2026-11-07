import type { EarlyRepaymentResult, LoanCalculation, LoanTerms, PrepaymentPenalty } from '@/types/calculation'
import { fromAgorot, toAgorot } from './money'
import { calculateLoan } from './schedule'
import { LoanCalculationError } from './validation'

/**
 * Simplified early repayment penalty. Real lenders often use contractual formulas
 * (e.g. rate-differential fees) that this model does not reproduce.
 */
export const calculatePrepaymentPenalty = (penalty: PrepaymentPenalty, outstandingPrincipal: number): number => {
  if (outstandingPrincipal <= 0) return 0
  switch (penalty.type) {
    case 'none':
      return 0
    case 'fixed':
      return fromAgorot(toAgorot(penalty.value))
    case 'percentage':
      return fromAgorot(Math.round((toAgorot(outstandingPrincipal) * penalty.value) / 100))
  }
}

/**
 * Simulates paying the loan off right after the scheduled payment of `month` (1..n).
 * Choosing the final month means the loan simply matures and no penalty is charged.
 */
export const simulateEarlyRepayment = (input: LoanTerms | LoanCalculation, month: number): EarlyRepaymentResult => {
  const calc = 'schedule' in input ? input : calculateLoan(input)
  const { schedule, terms, metrics } = calc
  const n = schedule.length

  if (!Number.isInteger(month) || month < 1 || month > n) {
    throw new LoanCalculationError([{ field: 'month', message: `חודש הפירעון חייב להיות מספר שלם בין 1 ל-${n}` }])
  }

  const isMaturity = month === n
  const paid = schedule.slice(0, month)
  const sum = (pick: (r: (typeof paid)[number]) => number) => paid.reduce((acc, r) => acc + toAgorot(pick(r)), 0)

  const paymentsMade = sum((r) => r.totalPayment)
  const interestPaid = sum((r) => r.interestPaid)
  const principalPaid = sum((r) => r.principalPaid + r.balloonPaid)
  const remaining = isMaturity ? 0 : toAgorot(schedule[month - 1].closingBalance)
  const penalty = isMaturity ? 0 : toAgorot(calculatePrepaymentPenalty(terms.prepaymentPenalty, fromAgorot(remaining)))
  const payoff = remaining + penalty
  const fees = toAgorot(terms.upfrontFees)
  const interestSaved = toAgorot(metrics.totalInterest) - interestPaid

  return {
    month,
    isMaturity,
    regularPaymentsMade: fromAgorot(paymentsMade),
    principalPaidToDate: fromAgorot(principalPaid),
    interestPaidToDate: fromAgorot(interestPaid),
    remainingPrincipal: fromAgorot(remaining),
    penalty: fromAgorot(penalty),
    payoffAmount: fromAgorot(payoff),
    upfrontFees: fromAgorot(fees),
    totalCashOutflow: fromAgorot(fees + paymentsMade + payoff),
    originalTotalInterest: metrics.totalInterest,
    interestSaved: fromAgorot(interestSaved),
    netSavings: fromAgorot(interestSaved - penalty),
  }
}
