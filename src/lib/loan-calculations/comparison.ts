import { COMPARABLE_METRICS } from '@/constants/comparison'
import type { SeriesPoint } from '@/types/chart'
import type { ComparableMetric, ComparisonInput, ComparisonResult, ComparisonRow, ComparisonSeriesKind } from '@/types/comparison'
import { simulateEarlyRepayment } from './early-repayment'
import { outstandingPrincipalAt } from './schedule'

export const compareLoans = (items: ComparisonInput[], horizonMonth: number): ComparisonResult => {
  const rows: ComparisonRow[] = items.map(({ id, calculation }) => {
    const { metrics, schedule } = calculation
    const month = Math.max(1, Math.min(Math.floor(horizonMonth), schedule.length))
    const matured = horizonMonth >= schedule.length
    return {
      id,
      principal: metrics.principal,
      annualRate: metrics.annualRate,
      durationMonths: metrics.durationMonths,
      initialRegularPayment: metrics.initialRegularPayment,
      maxRegularPayment: metrics.maxRegularPayment,
      balloonPayment: metrics.balloonPayment,
      totalInterest: metrics.totalInterest,
      totalFinancingCost: metrics.totalFinancingCost,
      totalScheduledPaymentsWithFees: metrics.totalScheduledPaymentsWithFees,
      horizonMonth: month,
      outstandingAtHorizon: outstandingPrincipalAt(schedule, horizonMonth),
      payoffAtHorizon: matured ? null : simulateEarlyRepayment(calculation, month).payoffAmount,
    }
  })

  const minima = Object.fromEntries(
    COMPARABLE_METRICS.map((metric) => {
      const values = rows.map((r) => r[metric]).filter((v): v is number => v !== null)
      if (values.length < 2) return [metric, []]
      const min = Math.min(...values)
      const max = Math.max(...values)
      if (min === max) return [metric, []]
      return [metric, rows.filter((r) => r[metric] === min).map((r) => r.id)]
    }),
  ) as Record<ComparableMetric, string[]>

  return {
    rows,
    minima,
    principalMismatch: new Set(rows.map((r) => r.principal)).size > 1,
    durationMismatch: new Set(rows.map((r) => r.durationMonths)).size > 1,
    maxDurationMonths: Math.max(0, ...rows.map((r) => r.durationMonths)),
  }
}

/** Per-month series for charts. Values after a loan's maturity are null so lines end instead of dropping. */
export const buildComparisonSeries = (items: ComparisonInput[], pick: ComparisonSeriesKind): SeriesPoint[] => {
  const maxN = Math.max(0, ...items.map((i) => i.calculation.schedule.length))
  const points: SeriesPoint[] = []
  const cumulative = new Map<string, number>()

  for (let month = pick === 'balance' ? 0 : 1; month <= maxN; month++) {
    const point: SeriesPoint = { month }
    for (const { id, calculation } of items) {
      const { schedule } = calculation
      if (pick === 'balance') {
        point[id] = month <= schedule.length ? outstandingPrincipalAt(schedule, month) : null
      } else if (month > schedule.length) {
        point[id] = null
      } else if (pick === 'payment') {
        point[id] = schedule[month - 1].totalPayment
      } else {
        const next = Math.round(((cumulative.get(id) ?? 0) + schedule[month - 1].interestPaid) * 100) / 100
        cumulative.set(id, next)
        point[id] = next
      }
    }
    points.push(point)
  }
  return points
}
