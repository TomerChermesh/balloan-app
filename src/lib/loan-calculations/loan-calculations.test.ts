import { describe, expect, it } from 'vitest'
import type { LoanTerms, ScheduleRow } from '@/types/calculation'
import { annuityPayment, buildAmortizationSchedule, buildComparisonSeries, calculateLoan, calculateMonthlyPayment, calculatePrepaymentPenalty, calculateTotalInterest, calculateTotalPayments, compareLoans, effectiveAnnualRate, effectiveBalloon, LoanCalculationError, loanInputToTerms, outstandingPrincipalAt, remainingPrincipalByMonth, simulateEarlyRepayment, toAgorot, validateLoanTerms } from './index'

const sumAgorot = (rows: ScheduleRow[], key: keyof ScheduleRow) => rows.reduce((acc, r) => acc + toAgorot(r[key]), 0)

/** Asserts every reconciliation invariant the schedule must satisfy, exactly in agorot. */
const expectReconciled = (terms: LoanTerms) => {
  const { schedule, metrics, terms: t } = calculateLoan(terms)
  const P = toAgorot(t.principal)

  expect(schedule).toHaveLength(t.durationMonths)
  expect(schedule[schedule.length - 1].closingBalance).toBe(0)
  expect(sumAgorot(schedule, 'principalPaid') + sumAgorot(schedule, 'balloonPaid')).toBe(P)
  expect(sumAgorot(schedule, 'totalPayment')).toBe(P + sumAgorot(schedule, 'interestPaid'))
  expect(toAgorot(metrics.totalPrincipalRepaid)).toBe(P)
  expect(toAgorot(metrics.totalScheduledPayments)).toBe(P + toAgorot(metrics.totalInterest))

  let prevClosing = P
  for (const row of schedule) {
    expect(toAgorot(row.openingBalance)).toBe(prevClosing)
    expect(toAgorot(row.regularPayment)).toBe(toAgorot(row.principalPaid) + toAgorot(row.interestPaid))
    expect(toAgorot(row.totalPayment)).toBe(toAgorot(row.regularPayment) + toAgorot(row.balloonPaid))
    expect(toAgorot(row.closingBalance)).toBe(toAgorot(row.openingBalance) - toAgorot(row.principalPaid) - toAgorot(row.balloonPaid))
    expect(row.principalPaid).toBeGreaterThanOrEqual(0)
    expect(row.interestPaid).toBeGreaterThanOrEqual(0)
    expect(row.closingBalance).toBeGreaterThanOrEqual(0)
    for (const v of Object.values(row)) expect(Number.isInteger(toAgorot(v)) && Math.abs(v * 100 - toAgorot(v)) < 1e-6).toBe(true)
    prevClosing = toAgorot(row.closingBalance)
  }
  // Balloon only in the final month, never double-counted in principalPaid.
  schedule.slice(0, -1).forEach((row) => expect(row.balloonPaid).toBe(0))
  expect(sumAgorot(schedule, 'balloonPaid')).toBe(toAgorot(t.balloonAmount))
  return { schedule, metrics }
}

describe('annuityPayment formula', () => {
  it('matches the standard Shpitzer formula', () => {
    expect(annuityPayment(100_000, 0, 5 / 1200, 36)).toBeCloseTo(2997.0897, 3)
    expect(annuityPayment(100_000, 0, 6 / 1200, 12)).toBeCloseTo(8606.643, 3)
  })

  it('handles a partial balloon', () => {
    expect(annuityPayment(100_000, 40_000, 6 / 1200, 36)).toBeCloseTo(2025.3162, 3)
  })

  it('falls back to (P - B) / n at zero interest', () => {
    expect(annuityPayment(12_000, 0, 0, 12)).toBe(1000)
    expect(annuityPayment(12_000, 6_000, 0, 12)).toBe(500)
  })
})

describe('zero interest', () => {
  it('standard amortization splits principal evenly with no interest', () => {
    const { schedule, metrics } = expectReconciled({ principal: 12_000, annualRate: 0, durationMonths: 12, repaymentMethod: 'amortizing' })
    expect(schedule.every((r) => r.regularPayment === 1000 && r.interestPaid === 0)).toBe(true)
    expect(metrics.totalInterest).toBe(0)
    expect(metrics.totalScheduledPayments).toBe(12_000)
  })

  it('absorbs rounding residue in the final month', () => {
    const { schedule } = expectReconciled({ principal: 1000, annualRate: 0, durationMonths: 3, repaymentMethod: 'amortizing' })
    expect(schedule.map((r) => r.regularPayment)).toEqual([333.33, 333.33, 333.34])
  })

  it('partial balloon at zero interest', () => {
    const { schedule, metrics } = expectReconciled({
      principal: 12_000,
      annualRate: 0,
      durationMonths: 12,
      repaymentMethod: 'partial_balloon',
      balloonAmount: 6_000,
    })
    expect(schedule[0].regularPayment).toBe(500)
    expect(metrics.finalMonthTotalPayment).toBe(6_500)
  })

  it('full balloon at zero interest pays nothing until maturity', () => {
    const { schedule } = expectReconciled({ principal: 12_000, annualRate: 0, durationMonths: 12, repaymentMethod: 'full_balloon' })
    expect(schedule.slice(0, -1).every((r) => r.totalPayment === 0)).toBe(true)
    expect(schedule[11].totalPayment).toBe(12_000)
  })

  it('equal principal at zero interest', () => {
    const { metrics } = expectReconciled({ principal: 10_000, annualRate: 0, durationMonths: 3, repaymentMethod: 'equal_principal' })
    expect(metrics.totalInterest).toBe(0)
  })
})

describe('standard amortization (Shpitzer)', () => {
  it('12-month term', () => {
    const terms: LoanTerms = { principal: 100_000, annualRate: 6, durationMonths: 12, repaymentMethod: 'amortizing' }
    const { schedule, metrics } = expectReconciled(terms)
    expect(calculateMonthlyPayment(terms)).toBe(8606.64)
    expect(metrics.initialRegularPayment).toBe(8606.64)
    expect(schedule[0].interestPaid).toBe(500)
    expect(schedule[0].principalPaid).toBe(8106.64)
    expect(Math.abs(toAgorot(metrics.finalRegularPayment) - 860_664)).toBeLessThanOrEqual(10)
    expect(metrics.totalInterest).toBeCloseTo(8606.643 * 12 - 100_000, 0)
    expect(metrics.balloonPayment).toBe(0)
  })

  it('36-month term', () => {
    const terms: LoanTerms = { principal: 100_000, annualRate: 5, durationMonths: 36, repaymentMethod: 'amortizing' }
    const { metrics } = expectReconciled(terms)
    expect(metrics.initialRegularPayment).toBe(2997.09)
    expect(metrics.totalInterest).toBeCloseTo(2997.0897 * 36 - 100_000, 0)
    expect(metrics.maxRegularPayment).toBeLessThan(2997.2)
  })

  it('interest declines and principal grows over time', () => {
    const schedule = buildAmortizationSchedule({ principal: 50_000, annualRate: 8, durationMonths: 24, repaymentMethod: 'amortizing' })
    for (let i = 1; i < schedule.length - 1; i++) {
      expect(schedule[i].interestPaid).toBeLessThanOrEqual(schedule[i - 1].interestPaid)
      expect(schedule[i].principalPaid).toBeGreaterThanOrEqual(schedule[i - 1].principalPaid)
    }
  })
})

describe('partial balloon', () => {
  const terms: LoanTerms = {
    principal: 100_000,
    annualRate: 6,
    durationMonths: 36,
    repaymentMethod: 'partial_balloon',
    balloonAmount: 40_000,
  }

  it('computes the regular payment with the balloon discounted', () => {
    const { metrics } = expectReconciled(terms)
    expect(metrics.initialRegularPayment).toBe(2025.32)
    expect(calculateMonthlyPayment(terms)).toBe(2025.32)
  })

  it('pays the balloon on top of the final regular payment', () => {
    const { schedule, metrics } = expectReconciled(terms)
    const last = schedule[35]
    expect(last.balloonPaid).toBe(40_000)
    expect(last.openingBalance).toBeGreaterThan(40_000)
    expect(last.totalPayment).toBeCloseTo(last.regularPayment + 40_000, 2)
    // Rounding the payment up by 0.375 agorot compounds over 36 months; the last payment absorbs it.
    expect(Math.abs(toAgorot(last.regularPayment) - 202_532)).toBeLessThanOrEqual(25)
    expect(metrics.balloonPayment).toBe(40_000)
    expect(metrics.finalMonthTotalPayment).toBe(last.totalPayment)
    expect(metrics.maxRegularPayment).toBeLessThan(2026)
  })

  it('balance just before the final month approaches the balloon', () => {
    const schedule = buildAmortizationSchedule(terms)
    expect(schedule[34].closingBalance).toBeGreaterThan(40_000)
    expect(schedule[34].closingBalance).toBeLessThan(42_100)
  })

  it('total interest is higher than an equivalent standard loan', () => {
    const balloon = calculateLoan(terms).metrics.totalInterest
    const standard = calculateLoan({ ...terms, repaymentMethod: 'amortizing' }).metrics.totalInterest
    expect(balloon).toBeGreaterThan(standard)
  })

  it('12-month partial balloon', () => {
    expectReconciled({ ...terms, durationMonths: 12, balloonAmount: 99_999.99 })
  })
})

describe('full balloon (interest only)', () => {
  it('pays only interest monthly and the whole principal at maturity', () => {
    const { schedule, metrics } = expectReconciled({ principal: 120_000, annualRate: 6, durationMonths: 36, repaymentMethod: 'full_balloon' })
    for (const row of schedule) {
      expect(row.interestPaid).toBe(600)
      expect(row.regularPayment).toBe(600)
      expect(row.principalPaid).toBe(0)
    }
    expect(schedule[35].balloonPaid).toBe(120_000)
    expect(schedule[35].totalPayment).toBe(120_600)
    expect(metrics.totalInterest).toBe(21_600)
    expect(metrics.balloonPayment).toBe(120_000)
    expect(metrics.initialRegularPayment).toBe(600)
    expect(metrics.finalMonthTotalPayment).toBe(120_600)
  })

  it('ignores a stale balloon value and uses the principal', () => {
    const { metrics } = calculateLoan({
      principal: 50_000,
      annualRate: 4,
      durationMonths: 12,
      repaymentMethod: 'full_balloon',
      balloonAmount: 123,
    })
    expect(metrics.balloonPayment).toBe(50_000)
  })
})

describe('equal principal', () => {
  it('repays a constant principal with declining interest', () => {
    const { schedule, metrics } = expectReconciled({ principal: 120_000, annualRate: 6, durationMonths: 12, repaymentMethod: 'equal_principal' })
    expect(schedule.every((r) => r.principalPaid === 10_000)).toBe(true)
    expect(schedule[0].interestPaid).toBe(600)
    expect(schedule[0].regularPayment).toBe(10_600)
    expect(schedule[11].interestPaid).toBe(50)
    // Sum of interest = r * P * (n+1)/2
    expect(metrics.totalInterest).toBe(3_900)
    expect(metrics.maxRegularPayment).toBe(10_600)
    expect(metrics.initialRegularPayment).toBe(10_600)
  })

  it('distributes non-divisible principal without residue (36 months)', () => {
    const { schedule } = expectReconciled({ principal: 100_000, annualRate: 7.3, durationMonths: 36, repaymentMethod: 'equal_principal' })
    const principals = new Set(schedule.map((r) => r.principalPaid))
    expect([...principals].every((p) => Math.abs(toAgorot(p) - 277_778) <= 1)).toBe(true)
  })

  it('first-month payment from calculateMonthlyPayment', () => {
    expect(calculateMonthlyPayment({ principal: 120_000, annualRate: 6, durationMonths: 12, repaymentMethod: 'equal_principal' })).toBe(10_600)
  })
})

describe('prime-linked rates', () => {
  const base = {
    annualInterestType: 'prime' as const,
    fixedAnnualRate: null,
    principal: 120_000,
    durationMonths: 60,
    repaymentMethod: 'amortizing' as const,
    balloonAmount: 0,
    upfrontFees: 0,
    prepaymentPenaltyType: 'none' as const,
    prepaymentPenaltyValue: 0,
  }

  it('positive spread adds to the prime rate', () => {
    expect(effectiveAnnualRate({ ...base, primeSpread: 1.5 }, 6)).toBe(7.5)
    const { metrics } = calculateLoan(loanInputToTerms({ ...base, primeSpread: 1.5 }, 6))
    expect(metrics.annualRate).toBe(7.5)
    expect(metrics.initialRegularPayment).toBe(2404.55)
  })

  it('negative spread subtracts from the prime rate without float noise', () => {
    expect(effectiveAnnualRate({ ...base, primeSpread: -0.5 }, 6.1)).toBe(5.6)
    const { metrics } = calculateLoan(loanInputToTerms({ ...base, primeSpread: -0.5 }, 6))
    expect(metrics.annualRate).toBe(5.5)
    expect(metrics.initialRegularPayment).toBe(2292.14)
  })

  it('zero spread equals the prime rate', () => {
    expect(effectiveAnnualRate({ ...base, primeSpread: 0 }, 4.5)).toBe(4.5)
  })

  it('a negative effective rate is rejected', () => {
    const terms = loanInputToTerms({ ...base, primeSpread: -7 }, 6)
    expect(terms.annualRate).toBe(-1)
    expect(validateLoanTerms(terms).map((i) => i.field)).toContain('annualRate')
    expect(() => calculateLoan(terms)).toThrow(LoanCalculationError)
  })

  it('fixed rate ignores the prime rate', () => {
    expect(effectiveAnnualRate({ annualInterestType: 'fixed', fixedAnnualRate: 3.9, primeSpread: 2 }, 6)).toBe(3.9)
  })
})

describe('effective balloon per repayment method', () => {
  it('discards stale values for incompatible methods', () => {
    expect(effectiveBalloon('amortizing', 100, 40)).toBe(0)
    expect(effectiveBalloon('equal_principal', 100, 40)).toBe(0)
    expect(effectiveBalloon('full_balloon', 100, 40)).toBe(100)
    expect(effectiveBalloon('partial_balloon', 100, 40)).toBe(40)
  })
})

describe('remaining principal', () => {
  const terms: LoanTerms = { principal: 60_000, annualRate: 5, durationMonths: 24, repaymentMethod: 'amortizing' }

  it('starts at the principal and ends at zero', () => {
    const balances = remainingPrincipalByMonth(buildAmortizationSchedule(terms))
    expect(balances).toHaveLength(25)
    expect(balances[0]).toBe(60_000)
    expect(balances[24]).toBe(0)
    for (let i = 1; i < balances.length; i++) expect(balances[i]).toBeLessThan(balances[i - 1])
  })

  it('outstandingPrincipalAt clamps out-of-range months', () => {
    const schedule = buildAmortizationSchedule(terms)
    expect(outstandingPrincipalAt(schedule, 0)).toBe(60_000)
    expect(outstandingPrincipalAt(schedule, -3)).toBe(60_000)
    expect(outstandingPrincipalAt(schedule, 10)).toBe(schedule[9].closingBalance)
    expect(outstandingPrincipalAt(schedule, 24)).toBe(0)
    expect(outstandingPrincipalAt(schedule, 999)).toBe(0)
  })
})

describe('totals helpers', () => {
  it('total payments = principal + interest; fees are separate', () => {
    const { schedule, metrics } = calculateLoan({
      principal: 80_000,
      annualRate: 9.9,
      durationMonths: 48,
      repaymentMethod: 'amortizing',
      upfrontFees: 750,
    })
    expect(calculateTotalPayments(schedule)).toBe(metrics.totalScheduledPayments)
    expect(calculateTotalInterest(schedule)).toBe(metrics.totalInterest)
    expect(metrics.totalFees).toBe(750)
    expect(toAgorot(metrics.totalScheduledPaymentsWithFees)).toBe(toAgorot(metrics.totalScheduledPayments) + 75_000)
    expect(toAgorot(metrics.totalFinancingCost)).toBe(toAgorot(metrics.totalInterest) + 75_000)
  })
})

describe('early repayment', () => {
  const terms: LoanTerms = {
    principal: 100_000,
    annualRate: 6,
    durationMonths: 36,
    repaymentMethod: 'amortizing',
    upfrontFees: 500,
    prepaymentPenalty: { type: 'none', value: 0 },
  }

  it('month 1: pays the first scheduled payment, then the remaining principal', () => {
    const calc = calculateLoan(terms)
    const r = simulateEarlyRepayment(calc, 1)
    const first = calc.schedule[0]
    expect(r.isMaturity).toBe(false)
    expect(r.regularPaymentsMade).toBe(first.totalPayment)
    expect(r.interestPaidToDate).toBe(500)
    expect(r.remainingPrincipal).toBe(first.closingBalance)
    expect(r.penalty).toBe(0)
    expect(r.payoffAmount).toBe(first.closingBalance)
    expect(toAgorot(r.totalCashOutflow)).toBe(toAgorot(500) + toAgorot(first.totalPayment) + toAgorot(first.closingBalance))
    expect(toAgorot(r.interestSaved)).toBe(toAgorot(calc.metrics.totalInterest) - toAgorot(500))
    expect(r.netSavings).toBe(r.interestSaved)
    // Paying off early: outflow = fees + principal + interest to date
    expect(toAgorot(r.totalCashOutflow)).toBe(toAgorot(500) + toAgorot(100_000) + toAgorot(r.interestPaidToDate))
  })

  it('at maturity: no payoff, no penalty, no savings', () => {
    const calc = calculateLoan({ ...terms, prepaymentPenalty: { type: 'percentage', value: 2 } })
    const r = simulateEarlyRepayment(calc, 36)
    expect(r.isMaturity).toBe(true)
    expect(r.remainingPrincipal).toBe(0)
    expect(r.penalty).toBe(0)
    expect(r.payoffAmount).toBe(0)
    expect(r.interestSaved).toBe(0)
    expect(r.netSavings).toBe(0)
    expect(r.regularPaymentsMade).toBe(calc.metrics.totalScheduledPayments)
    expect(r.totalCashOutflow).toBe(calc.metrics.totalScheduledPaymentsWithFees)
  })

  it('at maturity of a balloon loan the balloon is part of the scheduled payments, not a payoff', () => {
    const calc = calculateLoan({ ...terms, repaymentMethod: 'full_balloon', prepaymentPenalty: { type: 'fixed', value: 1000 } })
    const r = simulateEarlyRepayment(calc, 36)
    expect(r.penalty).toBe(0)
    expect(r.payoffAmount).toBe(0)
    expect(r.principalPaidToDate).toBe(100_000)
  })

  it('fixed early repayment fee', () => {
    const calc = calculateLoan({ ...terms, prepaymentPenalty: { type: 'fixed', value: 1_250.5 } })
    const r = simulateEarlyRepayment(calc, 12)
    expect(r.penalty).toBe(1_250.5)
    expect(toAgorot(r.payoffAmount)).toBe(toAgorot(r.remainingPrincipal) + 125_050)
    expect(toAgorot(r.netSavings)).toBe(toAgorot(r.interestSaved) - 125_050)
  })

  it('percentage early repayment fee on outstanding principal', () => {
    const calc = calculateLoan({ ...terms, prepaymentPenalty: { type: 'percentage', value: 1.5 } })
    const r = simulateEarlyRepayment(calc, 12)
    expect(r.penalty).toBeCloseTo(r.remainingPrincipal * 0.015, 2)
    expect(toAgorot(r.payoffAmount)).toBe(toAgorot(r.remainingPrincipal) + toAgorot(r.penalty))
  })

  it('partial balloon payoff includes the not-yet-paid balloon', () => {
    const calc = calculateLoan({ ...terms, repaymentMethod: 'partial_balloon', balloonAmount: 30_000 })
    const r = simulateEarlyRepayment(calc, 35)
    expect(r.remainingPrincipal).toBeGreaterThan(30_000)
    expect(toAgorot(r.principalPaidToDate) + toAgorot(r.remainingPrincipal)).toBe(toAgorot(100_000))
  })

  it('accepts raw terms as input', () => {
    expect(simulateEarlyRepayment(terms, 6).month).toBe(6)
  })

  it('rejects months outside 1..n or non-integers', () => {
    expect(() => simulateEarlyRepayment(terms, 0)).toThrow(LoanCalculationError)
    expect(() => simulateEarlyRepayment(terms, 37)).toThrow(LoanCalculationError)
    expect(() => simulateEarlyRepayment(terms, 2.5)).toThrow(LoanCalculationError)
  })

  it('penalty is zero when nothing is outstanding', () => {
    expect(calculatePrepaymentPenalty({ type: 'fixed', value: 500 }, 0)).toBe(0)
    expect(calculatePrepaymentPenalty({ type: 'percentage', value: 3 }, 0)).toBe(0)
    expect(calculatePrepaymentPenalty({ type: 'none', value: 0 }, 1000)).toBe(0)
  })
})

describe('invalid financial inputs', () => {
  const valid: LoanTerms = { principal: 10_000, annualRate: 5, durationMonths: 12, repaymentMethod: 'amortizing' }
  const fieldsFor = (patch: Partial<LoanTerms>) => validateLoanTerms({ ...valid, ...patch }).map((i) => i.field)

  it('accepts valid terms', () => {
    expect(validateLoanTerms(valid)).toEqual([])
  })

  it.each([
    [{ principal: 0 }, 'principal'],
    [{ principal: -5 }, 'principal'],
    [{ principal: NaN }, 'principal'],
    [{ principal: Infinity }, 'principal'],
    [{ principal: 1e12 }, 'principal'],
    [{ annualRate: -0.01 }, 'annualRate'],
    [{ annualRate: NaN }, 'annualRate'],
    [{ annualRate: 101 }, 'annualRate'],
    [{ durationMonths: 0 }, 'durationMonths'],
    [{ durationMonths: 12.5 }, 'durationMonths'],
    [{ durationMonths: 601 }, 'durationMonths'],
    [{ repaymentMethod: 'mystery' as LoanTerms['repaymentMethod'] }, 'repaymentMethod'],
    [{ repaymentMethod: 'partial_balloon' as const, balloonAmount: 0 }, 'balloonAmount'],
    [{ repaymentMethod: 'partial_balloon' as const, balloonAmount: 10_000 }, 'balloonAmount'],
    [{ repaymentMethod: 'partial_balloon' as const, balloonAmount: 20_000 }, 'balloonAmount'],
    [{ repaymentMethod: 'partial_balloon' as const }, 'balloonAmount'],
    [{ upfrontFees: -1 }, 'upfrontFees'],
    [{ prepaymentPenalty: { type: 'fixed' as const, value: -1 } }, 'prepaymentPenalty'],
    [{ prepaymentPenalty: { type: 'percentage' as const, value: 120 } }, 'prepaymentPenalty'],
  ])('rejects %o', (patch, field) => {
    expect(fieldsFor(patch)).toContain(field)
    expect(() => calculateLoan({ ...valid, ...patch })).toThrow(LoanCalculationError)
  })

  it('ignores a balloon value on amortizing loans instead of failing', () => {
    expect(fieldsFor({ balloonAmount: 50_000 })).toEqual([])
  })
})

describe('floating-point edge cases', () => {
  it('converts tricky decimals to agorot correctly', () => {
    expect(toAgorot(1.005)).toBe(101)
    expect(toAgorot(0.1 + 0.2)).toBe(30)
    expect(toAgorot(1234.565)).toBe(123457)
    expect(toAgorot(-2.675)).toBe(-268)
  })

  it.each([
    { principal: 0.01, annualRate: 5, durationMonths: 12, repaymentMethod: 'amortizing' as const },
    { principal: 0.1, annualRate: 0, durationMonths: 12, repaymentMethod: 'amortizing' as const },
    { principal: 99_999.99, annualRate: 7.77, durationMonths: 37, repaymentMethod: 'amortizing' as const },
    { principal: 1_234_567.89, annualRate: 3.333, durationMonths: 360, repaymentMethod: 'amortizing' as const },
    { principal: 1_000_000, annualRate: 99, durationMonths: 600, repaymentMethod: 'amortizing' as const },
    { principal: 0.03, annualRate: 4, durationMonths: 7, repaymentMethod: 'equal_principal' as const },
    { principal: 333_333.33, annualRate: 0.01, durationMonths: 240, repaymentMethod: 'equal_principal' as const },
    { principal: 77_777.77, annualRate: 12.345, durationMonths: 59, repaymentMethod: 'partial_balloon' as const, balloonAmount: 33_333.33 },
    { principal: 50_000, annualRate: 6.1, durationMonths: 1, repaymentMethod: 'partial_balloon' as const, balloonAmount: 0.01 },
    { principal: 50_000.5, annualRate: 0.001, durationMonths: 1, repaymentMethod: 'full_balloon' as const },
    { principal: 10_000, annualRate: 5, durationMonths: 1, repaymentMethod: 'amortizing' as const },
  ])('reconciles exactly: %o', (terms) => {
    expectReconciled(terms)
  })

  it('rounds principal entered with sub-agora precision', () => {
    const { metrics } = expectReconciled({ principal: 1000.004, annualRate: 5, durationMonths: 12, repaymentMethod: 'amortizing' })
    expect(metrics.principal).toBe(1000)
  })
})

describe('comparison', () => {
  const a = { id: 'a', calculation: calculateLoan({ principal: 100_000, annualRate: 6, durationMonths: 36, repaymentMethod: 'amortizing' }) }
  const b = {
    id: 'b',
    calculation: calculateLoan({ principal: 100_000, annualRate: 5.5, durationMonths: 36, repaymentMethod: 'full_balloon' }),
  }
  const c = { id: 'c', calculation: calculateLoan({ principal: 80_000, annualRate: 6, durationMonths: 24, repaymentMethod: 'equal_principal' }) }

  it('finds per-metric minima without a single winner', () => {
    const result = compareLoans([a, b], 12)
    expect(result.minima.initialRegularPayment).toEqual(['b'])
    expect(result.minima.totalInterest).toEqual(['a'])
    expect(result.principalMismatch).toBe(false)
    expect(result.durationMismatch).toBe(false)
  })

  it('flags principal and duration mismatches', () => {
    const result = compareLoans([a, c], 12)
    expect(result.principalMismatch).toBe(true)
    expect(result.durationMismatch).toBe(true)
    expect(result.maxDurationMonths).toBe(36)
  })

  it('horizon metrics: matured loans have zero balance and no payoff', () => {
    const result = compareLoans([a, c], 30)
    const rowC = result.rows.find((r) => r.id === 'c')!
    const rowA = result.rows.find((r) => r.id === 'a')!
    expect(rowC.outstandingAtHorizon).toBe(0)
    expect(rowC.payoffAtHorizon).toBeNull()
    expect(rowA.outstandingAtHorizon).toBe(a.calculation.schedule[29].closingBalance)
    expect(rowA.payoffAtHorizon).toBe(rowA.outstandingAtHorizon)
  })

  it('no minima are highlighted when all values tie', () => {
    expect(compareLoans([a, { ...a, id: 'a2' }], 12).minima.totalInterest).toEqual([])
  })

  it('builds chart series that end at each loan maturity', () => {
    const balance = buildComparisonSeries([a, c], 'balance')
    expect(balance).toHaveLength(37)
    expect(balance[0]).toMatchObject({ month: 0, a: 100_000, c: 80_000 })
    expect(balance[24].c).toBe(0)
    expect(balance[25].c).toBeNull()

    const interest = buildComparisonSeries([a, c], 'cumulativeInterest')
    expect(interest[35].a).toBe(a.calculation.metrics.totalInterest)

    const payments = buildComparisonSeries([b], 'payment')
    expect(payments[35].b).toBe(100_458.33)
  })
})
