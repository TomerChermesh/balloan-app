import type * as React from 'react'
import type { COMPARABLE_METRICS } from '@/constants/comparison'
import type { LoanCalculation } from '@/types/calculation'
import type { Loan } from '@/types/loan'

export interface ComparisonInput {
  id: string
  calculation: LoanCalculation
}

export interface ComparisonRow {
  id: string
  principal: number
  annualRate: number
  durationMonths: number
  initialRegularPayment: number
  maxRegularPayment: number
  balloonPayment: number
  totalInterest: number
  totalFinancingCost: number
  totalScheduledPaymentsWithFees: number
  /** Month actually used for horizon metrics (clamped to the loan's duration). */
  horizonMonth: number
  outstandingAtHorizon: number
  /** null when the loan has already matured at the horizon. */
  payoffAtHorizon: number | null
}

export type ComparableMetric = (typeof COMPARABLE_METRICS)[number]

export interface ComparisonResult {
  rows: ComparisonRow[]
  /** For each metric, the ids of the loans holding the minimum value (ties included). */
  minima: Record<ComparableMetric, string[]>
  principalMismatch: boolean
  durationMismatch: boolean
  maxDurationMonths: number
}

/** Which per-month value a comparison series tracks. */
export type ComparisonSeriesKind = 'balance' | 'payment' | 'cumulativeInterest'

/** One row of the comparison table. */
export interface ComparisonMetricDef {
  label: string
  description?: string
  /** When set, the lowest value across loans is highlighted. */
  metric?: ComparableMetric
  render: (row: ComparisonRow, loan: Loan) => React.ReactNode
}
