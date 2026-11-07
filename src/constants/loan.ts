export const INTEREST_TYPES = ['fixed', 'prime'] as const

export const REPAYMENT_METHODS = ['amortizing', 'partial_balloon', 'full_balloon', 'equal_principal'] as const

export const PREPAYMENT_PENALTY_TYPES = ['none', 'fixed', 'percentage'] as const

/** Input bounds enforced by the calculation engine, the form, and (mirrored) the Firestore rules. */
export const LOAN_LIMITS = {
  maxPrincipal: 100_000_000,
  maxDurationMonths: 600,
  maxAnnualRate: 100,
  maxPrimeRate: 50,
  minPrimeSpread: -20,
  maxPrimeSpread: 30,
} as const

export const MAX_TEXT_LENGTH = 80

export const MAX_NOTES_LENGTH = 1000
