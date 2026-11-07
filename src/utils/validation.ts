import { LOAN_LIMITS } from '@/constants/loan'

/** Returns a Hebrew error message, or null when the prime rate assumption is valid. */
export const validatePrimeRate = (value: number | null): string | null => {
  if (value === null || !Number.isFinite(value)) return 'יש להזין ריבית פריים'
  if (value < 0) return 'ריבית הפריים אינה יכולה להיות שלילית'
  if (value > LOAN_LIMITS.maxPrimeRate) return `ריבית הפריים אינה יכולה לעלות על ${LOAN_LIMITS.maxPrimeRate}%`
  return null
}
