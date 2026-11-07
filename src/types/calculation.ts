import type { Loan, PrepaymentPenaltyType, RepaymentMethod } from '@/types/loan'

export interface PrepaymentPenalty {
  type: PrepaymentPenaltyType
  /** ILS amount for 'fixed', percentage points of outstanding principal for 'percentage'. */
  value: number
}

/** Normalized, calculation-ready loan terms. All money in ILS, rates in percentage points. */
export interface LoanTerms {
  principal: number
  annualRate: number
  durationMonths: number
  repaymentMethod: RepaymentMethod
  /** Only used for 'partial_balloon'. Ignored (derived) for other methods. */
  balloonAmount?: number
  upfrontFees?: number
  prepaymentPenalty?: PrepaymentPenalty
}

/**
 * One month of the schedule. Money in ILS rounded to agorot.
 * `principalPaid` excludes the balloon; the balloon is reported separately in `balloonPaid`.
 * regularPayment = principalPaid + interestPaid
 * totalPayment = regularPayment + balloonPaid
 * closingBalance = openingBalance - principalPaid - balloonPaid
 */
export interface ScheduleRow {
  month: number
  openingBalance: number
  regularPayment: number
  principalPaid: number
  interestPaid: number
  balloonPaid: number
  totalPayment: number
  closingBalance: number
}

/** Money columns of a schedule row (everything except the month number). */
export type ScheduleMoneyColumn = keyof Omit<ScheduleRow, 'month'>

export interface LoanMetrics {
  annualRate: number
  monthlyRate: number
  durationMonths: number
  principal: number
  initialRegularPayment: number
  maxRegularPayment: number
  finalRegularPayment: number
  /** Regular payment plus balloon in the last month. */
  finalMonthTotalPayment: number
  balloonPayment: number
  totalPrincipalRepaid: number
  totalInterest: number
  totalFees: number
  /** Sum of all scheduled payments (principal + interest + balloon), excluding fees. */
  totalScheduledPayments: number
  totalScheduledPaymentsWithFees: number
  /** Interest + fees, i.e. everything paid beyond the principal. */
  totalFinancingCost: number
}

export interface LoanCalculation {
  terms: Required<LoanTerms>
  schedule: ScheduleRow[]
  metrics: LoanMetrics
}

export interface EarlyRepaymentResult {
  month: number
  /** True when the selected month is the final month — the loan simply matures, no penalty applies. */
  isMaturity: boolean
  regularPaymentsMade: number
  principalPaidToDate: number
  interestPaidToDate: number
  remainingPrincipal: number
  penalty: number
  /** Remaining principal + penalty, paid on top of the scheduled payment of the selected month. */
  payoffAmount: number
  upfrontFees: number
  /** Fees + all scheduled payments up to the month + payoff amount. */
  totalCashOutflow: number
  originalTotalInterest: number
  interestSaved: number
  /** Total cost of the full schedule minus total cost with early payoff (interest saved minus penalty). */
  netSavings: number
}

export interface ValidationIssue {
  field: keyof LoanTerms | 'month'
  message: string
}

/** Result of calculating a saved or draft loan without throwing. */
export type LoanCalculationOutcome =
  | { status: 'ok'; calculation: LoanCalculation }
  | { status: 'missing-prime' }
  | { status: 'invalid'; issues: ValidationIssue[] }

export type SuccessfulLoanCalculationOutcome = Extract<LoanCalculationOutcome, { status: 'ok' }>

export interface LoanWithOutcome {
  loan: Loan
  outcome: LoanCalculationOutcome
}

export interface LowestLoanMetric {
  loan: Loan
  value: number
}
