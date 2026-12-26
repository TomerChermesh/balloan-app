import type { LoanTerms } from '@/types/calculation'

/** Sample offers on the public landing page. Figures are computed live by the loan engine, never hard-coded. */
export interface LandingSampleOffer {
  key: 'a' | 'b'
  label: string
  terms: LoanTerms
}

export const LANDING_SAMPLE_OFFERS: readonly [LandingSampleOffer, LandingSampleOffer] = [
  {
    key: 'a',
    label: 'הצעה א׳',
    terms: { principal: 100_000, annualRate: 6.4, durationMonths: 60, repaymentMethod: 'amortizing' },
  },
  {
    key: 'b',
    label: 'הצעה ב׳',
    terms: {
      principal: 100_000,
      annualRate: 5.9,
      durationMonths: 60,
      repaymentMethod: 'partial_balloon',
      balloonAmount: 40_000,
      prepaymentPenalty: { type: 'percentage', value: 1 },
    },
  },
]

/** Month used for the early-repayment example on the landing page. */
export const LANDING_EARLY_REPAYMENT_MONTH = 24
