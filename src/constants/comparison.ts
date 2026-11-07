export const MIN_COMPARE = 2

export const MAX_COMPARE = 4

/** Metrics where the lowest value across compared loans is highlighted. */
export const COMPARABLE_METRICS = [
  'annualRate',
  'initialRegularPayment',
  'maxRegularPayment',
  'balloonPayment',
  'totalInterest',
  'totalFinancingCost',
  'totalScheduledPaymentsWithFees',
  'outstandingAtHorizon',
  'payoffAtHorizon',
] as const
