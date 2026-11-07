import type { LoanCalculation, LoanMetrics, LoanTerms, ScheduleRow } from '@/types/calculation'
import { fromAgorot, roundToAgorot, toAgorot } from './money'
import { effectiveBalloon, monthlyRateFromAnnual } from './rates'
import { assertValidLoanTerms } from './validation'

export const normalizeTerms = (terms: LoanTerms): Required<LoanTerms> => {
  assertValidLoanTerms(terms)
  return {
    principal: roundToAgorot(terms.principal),
    annualRate: terms.annualRate,
    durationMonths: terms.durationMonths,
    repaymentMethod: terms.repaymentMethod,
    balloonAmount: roundToAgorot(effectiveBalloon(terms.repaymentMethod, terms.principal, terms.balloonAmount)),
    upfrontFees: roundToAgorot(terms.upfrontFees ?? 0),
    prepaymentPenalty: terms.prepaymentPenalty ?? { type: 'none', value: 0 },
  }
}

/**
 * Annuity payment for principal P with a final balloon B, monthly rate r and n months:
 *   M = (P - B/(1+r)^n) * r / (1 - (1+r)^-n);  r = 0 ⇒ M = (P - B) / n.
 * B = 0 yields the standard (Shpitzer) formula M = P*r / (1 - (1+r)^-n).
 */
export const annuityPayment = (principal: number, balloon: number, monthlyRate: number, months: number): number => {
  if (monthlyRate === 0) return (principal - balloon) / months
  const discount = Math.pow(1 + monthlyRate, -months)
  return ((principal - balloon * discount) * monthlyRate) / (1 - discount)
}

/** The first month's regular payment (excluding any balloon), rounded to agorot. */
export const calculateMonthlyPayment = (terms: LoanTerms): number => {
  const t = normalizeTerms(terms)
  const r = monthlyRateFromAnnual(t.annualRate)
  switch (t.repaymentMethod) {
    case 'amortizing':
    case 'partial_balloon':
      return roundToAgorot(annuityPayment(t.principal, t.balloonAmount, r, t.durationMonths))
    case 'full_balloon':
      return roundToAgorot(t.principal * r)
    case 'equal_principal':
      return fromAgorot(scheduleInAgorot(t)[0].regularPayment)
  }
}

/**
 * Builds the schedule in integer agorot. Interest is rounded to agorot each month and the final month
 * absorbs any accumulated rounding difference so the closing balance is exactly zero.
 */
const scheduleInAgorot = (t: Required<LoanTerms>): ScheduleRow[] => {
  const r = monthlyRateFromAnnual(t.annualRate)
  const n = t.durationMonths
  const P = toAgorot(t.principal)
  const B = toAgorot(t.balloonAmount)
  const isAnnuity = t.repaymentMethod === 'amortizing' || t.repaymentMethod === 'partial_balloon'
  const annuity = isAnnuity ? Math.round(annuityPayment(P, B, r, n)) : 0

  const rows: ScheduleRow[] = []
  let balance = P

  for (let month = 1; month <= n; month++) {
    const isLast = month === n
    const openingBalance = balance
    const interestPaid = Math.round(openingBalance * r)
    let principalPaid = 0
    let balloonPaid = 0

    switch (t.repaymentMethod) {
      case 'amortizing':
      case 'partial_balloon':
        if (isLast) {
          principalPaid = openingBalance - B
          balloonPaid = B
        } else {
          principalPaid = Math.max(0, Math.min(annuity - interestPaid, openingBalance - B))
        }
        break
      case 'full_balloon':
        if (isLast) balloonPaid = openingBalance
        break
      case 'equal_principal':
        principalPaid = isLast ? openingBalance : Math.round((P * month) / n) - Math.round((P * (month - 1)) / n)
        break
    }

    const regularPayment = principalPaid + interestPaid
    balance = openingBalance - principalPaid - balloonPaid
    rows.push({
      month,
      openingBalance,
      regularPayment,
      principalPaid,
      interestPaid,
      balloonPaid,
      totalPayment: regularPayment + balloonPaid,
      closingBalance: balance,
    })
  }
  return rows
}

const rowToIls = (row: ScheduleRow): ScheduleRow => {
  return {
    month: row.month,
    openingBalance: fromAgorot(row.openingBalance),
    regularPayment: fromAgorot(row.regularPayment),
    principalPaid: fromAgorot(row.principalPaid),
    interestPaid: fromAgorot(row.interestPaid),
    balloonPaid: fromAgorot(row.balloonPaid),
    totalPayment: fromAgorot(row.totalPayment),
    closingBalance: fromAgorot(row.closingBalance),
  }
}

export const buildAmortizationSchedule = (terms: LoanTerms): ScheduleRow[] => {
  return scheduleInAgorot(normalizeTerms(terms)).map(rowToIls)
}

/** Sums a schedule column exactly by accumulating in agorot. */
export const sumColumn = (schedule: ScheduleRow[], key: Exclude<keyof ScheduleRow, 'month'>): number => {
  return fromAgorot(schedule.reduce((acc, row) => acc + toAgorot(row[key]), 0))
}

export const calculateTotalInterest = (schedule: ScheduleRow[]): number => {
  return sumColumn(schedule, 'interestPaid')
}

export const calculateTotalPayments = (schedule: ScheduleRow[]): number => {
  return sumColumn(schedule, 'totalPayment')
}

export const calculateBalloonRepayment = (schedule: ScheduleRow[]): number => {
  return sumColumn(schedule, 'balloonPaid')
}

/** Remaining principal after each month; index 0 is the initial principal, index n is 0. */
export const remainingPrincipalByMonth = (schedule: ScheduleRow[]): number[] => {
  if (schedule.length === 0) return []
  return [schedule[0].openingBalance, ...schedule.map((row) => row.closingBalance)]
}

/** Outstanding principal after the scheduled payment of `month` (0 = before the first payment). */
export const outstandingPrincipalAt = (schedule: ScheduleRow[], month: number): number => {
  if (schedule.length === 0) return 0
  if (month <= 0) return schedule[0].openingBalance
  if (month >= schedule.length) return 0
  return schedule[Math.floor(month) - 1].closingBalance
}

export const calculateMetrics = (terms: Required<LoanTerms>, schedule: ScheduleRow[]): LoanMetrics => {
  const totalInterest = calculateTotalInterest(schedule)
  const totalScheduledPayments = calculateTotalPayments(schedule)
  const last = schedule[schedule.length - 1]
  const regularPayments = schedule.map((row) => row.regularPayment)

  return {
    annualRate: terms.annualRate,
    monthlyRate: monthlyRateFromAnnual(terms.annualRate),
    durationMonths: terms.durationMonths,
    principal: terms.principal,
    initialRegularPayment: schedule[0].regularPayment,
    maxRegularPayment: Math.max(...regularPayments),
    finalRegularPayment: last.regularPayment,
    finalMonthTotalPayment: last.totalPayment,
    balloonPayment: calculateBalloonRepayment(schedule),
    totalPrincipalRepaid: fromAgorot(toAgorot(sumColumn(schedule, 'principalPaid')) + toAgorot(sumColumn(schedule, 'balloonPaid'))),
    totalInterest,
    totalFees: terms.upfrontFees,
    totalScheduledPayments,
    totalScheduledPaymentsWithFees: fromAgorot(toAgorot(totalScheduledPayments) + toAgorot(terms.upfrontFees)),
    totalFinancingCost: fromAgorot(toAgorot(totalInterest) + toAgorot(terms.upfrontFees)),
  }
}

/** Validates the terms and returns the full schedule plus summary metrics. */
export const calculateLoan = (terms: LoanTerms): LoanCalculation => {
  const normalized = normalizeTerms(terms)
  const schedule = scheduleInAgorot(normalized).map(rowToIls)
  return { terms: normalized, schedule, metrics: calculateMetrics(normalized, schedule) }
}
