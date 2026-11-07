import { LOAN_LIMITS, PREPAYMENT_PENALTY_TYPES, REPAYMENT_METHODS } from '@/constants/loan'
import type { LoanTerms, ValidationIssue } from '@/types/calculation'

export class LoanCalculationError extends Error {
  readonly issues: ValidationIssue[]

  constructor(issues: ValidationIssue[]) {
    super(issues.map((i) => `${i.field}: ${i.message}`).join('; '))
    this.name = 'LoanCalculationError'
    this.issues = issues
  }
}

const isFiniteNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

export const validateLoanTerms = (terms: LoanTerms): ValidationIssue[] => {
  const issues: ValidationIssue[] = []
  const { principal, annualRate, durationMonths, repaymentMethod } = terms

  if (!isFiniteNumber(principal) || principal <= 0) {
    issues.push({ field: 'principal', message: 'סכום ההלוואה חייב להיות גדול מאפס' })
  } else if (principal > LOAN_LIMITS.maxPrincipal) {
    issues.push({ field: 'principal', message: 'סכום ההלוואה גבוה מהמותר' })
  } else if (principal < 0.01) {
    issues.push({ field: 'principal', message: 'סכום ההלוואה חייב להיות לפחות אגורה אחת' })
  }

  if (!isFiniteNumber(annualRate)) {
    issues.push({ field: 'annualRate', message: 'יש להזין ריבית שנתית תקינה' })
  } else if (annualRate < 0) {
    issues.push({ field: 'annualRate', message: 'הריבית השנתית האפקטיבית אינה יכולה להיות שלילית' })
  } else if (annualRate > LOAN_LIMITS.maxAnnualRate) {
    issues.push({ field: 'annualRate', message: `הריבית השנתית אינה יכולה לעלות על ${LOAN_LIMITS.maxAnnualRate}%` })
  }

  if (!isFiniteNumber(durationMonths) || !Number.isInteger(durationMonths) || durationMonths < 1) {
    issues.push({ field: 'durationMonths', message: 'תקופת ההלוואה חייבת להיות מספר שלם של חודשים, לפחות 1' })
  } else if (durationMonths > LOAN_LIMITS.maxDurationMonths) {
    issues.push({ field: 'durationMonths', message: `תקופת ההלוואה אינה יכולה לעלות על ${LOAN_LIMITS.maxDurationMonths} חודשים` })
  }

  if (!REPAYMENT_METHODS.includes(repaymentMethod)) {
    issues.push({ field: 'repaymentMethod', message: 'שיטת החזר לא מוכרת' })
  }

  if (repaymentMethod === 'partial_balloon') {
    const b = terms.balloonAmount
    if (!isFiniteNumber(b) || b <= 0) {
      issues.push({ field: 'balloonAmount', message: 'בהלוואת בלון חלקי, סכום הבלון חייב להיות גדול מאפס' })
    } else if (isFiniteNumber(principal) && b >= principal) {
      issues.push({ field: 'balloonAmount', message: 'סכום הבלון חייב להיות קטן מסכום ההלוואה' })
    }
  }

  const fees = terms.upfrontFees ?? 0
  if (!isFiniteNumber(fees) || fees < 0) {
    issues.push({ field: 'upfrontFees', message: 'עמלות חייבות להיות מספר אי-שלילי' })
  }

  const penalty = terms.prepaymentPenalty
  if (penalty) {
    if (!PREPAYMENT_PENALTY_TYPES.includes(penalty.type)) {
      issues.push({ field: 'prepaymentPenalty', message: 'סוג עמלת פירעון מוקדם לא מוכר' })
    } else if (penalty.type !== 'none') {
      if (!isFiniteNumber(penalty.value) || penalty.value < 0) {
        issues.push({ field: 'prepaymentPenalty', message: 'עמלת הפירעון המוקדם חייבת להיות מספר אי-שלילי' })
      } else if (penalty.type === 'percentage' && penalty.value > 100) {
        issues.push({ field: 'prepaymentPenalty', message: 'אחוז העמלה אינו יכול לעלות על 100%' })
      }
    }
  }

  return issues
}

export const assertValidLoanTerms = (terms: LoanTerms): void => {
  const issues = validateLoanTerms(terms)
  if (issues.length > 0) throw new LoanCalculationError(issues)
}
