import { z } from 'zod'
import { ENGINE_FIELD_TO_FORM } from '@/constants/form'
import { INTEREST_TYPES, LOAN_LIMITS, MAX_NOTES_LENGTH, MAX_TEXT_LENGTH, PREPAYMENT_PENALTY_TYPES, REPAYMENT_METHODS } from '@/constants/loan'
import { validateLoanTerms } from '@/lib/loan-calculations'
import type { LoanFormValues } from '@/types/form'
import { formValuesToLoanInput, formValuesToTerms } from '@/utils/loan-form'

const optionalNumber = z.number().nullable()

const loanFormBaseSchema = z.object({
  name: z.string().trim().min(1, 'יש להזין שם להצעה').max(MAX_TEXT_LENGTH, `עד ${MAX_TEXT_LENGTH} תווים`),
  lender: z.string().trim().min(1, 'יש להזין את שם הגוף המלווה').max(MAX_TEXT_LENGTH, `עד ${MAX_TEXT_LENGTH} תווים`),
  principal: optionalNumber,
  annualInterestType: z.enum(INTEREST_TYPES),
  fixedAnnualRate: optionalNumber,
  primeSpread: optionalNumber,
  repaymentMethod: z.enum(REPAYMENT_METHODS),
  durationMonths: optionalNumber,
  balloonAmount: optionalNumber,
  prepaymentPenaltyType: z.enum(PREPAYMENT_PENALTY_TYPES),
  prepaymentPenaltyValue: optionalNumber,
  upfrontFees: optionalNumber,
  notes: z.string().max(MAX_NOTES_LENGTH, `עד ${MAX_NOTES_LENGTH} תווים`),
}) satisfies z.ZodType<LoanFormValues, LoanFormValues>

/** Builds the form schema. The prime rate is needed to reject negative effective rates. */
export const createLoanFormSchema = (primeRate: number | null) =>
  loanFormBaseSchema
    .superRefine((v, ctx) => {
      const required = (path: keyof LoanFormValues, message: string) => ctx.addIssue({ code: 'custom', path: [path], message })

      if (v.principal === null) required('principal', 'יש להזין סכום הלוואה')
      if (v.durationMonths === null) required('durationMonths', 'יש להזין תקופה בחודשים')
      if (v.annualInterestType === 'fixed' && v.fixedAnnualRate === null) required('fixedAnnualRate', 'יש להזין ריבית שנתית')
      if (v.annualInterestType === 'prime') {
        if (primeRate === null) required('primeSpread', 'יש להגדיר תחילה את ריבית הפריים לסימולציה')
        else if (v.primeSpread === null) required('primeSpread', 'יש להזין מרווח מהפריים (אפשר 0)')
        else if (v.primeSpread < LOAN_LIMITS.minPrimeSpread || v.primeSpread > LOAN_LIMITS.maxPrimeSpread)
          required('primeSpread', `המרווח חייב להיות בין ${LOAN_LIMITS.minPrimeSpread}% ל-${LOAN_LIMITS.maxPrimeSpread}%`)
      }
      if (v.repaymentMethod === 'partial_balloon' && v.balloonAmount === null) required('balloonAmount', 'יש להזין סכום בלון')
      if (v.prepaymentPenaltyType !== 'none' && v.prepaymentPenaltyValue === null) required('prepaymentPenaltyValue', 'יש להזין את גובה העמלה')
      if (ctx.issues.length > 0) return

      for (const issue of validateLoanTerms(formValuesToTerms(v, primeRate ?? 0))) {
        const path = ENGINE_FIELD_TO_FORM[issue.field]?.(v)
        if (path) ctx.addIssue({ code: 'custom', path: [path], message: issue.message })
      }
    })
    .transform(formValuesToLoanInput)
