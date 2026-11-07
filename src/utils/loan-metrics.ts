import type { LoanMetrics, LoanWithOutcome, LowestLoanMetric } from '@/types/calculation'

/** The calculable loan with the lowest value for the picked metric, or null if none can be calculated. */
export const findLowestBy = (items: LoanWithOutcome[], pick: (metrics: LoanMetrics) => number): LowestLoanMetric | null => {
  let best: LowestLoanMetric | null = null
  for (const { loan, outcome } of items) {
    if (outcome.status !== 'ok') continue
    const value = pick(outcome.calculation.metrics)
    if (!best || value < best.value) best = { loan, value }
  }
  return best
}
