import { describe, expect, it } from 'vitest'
import { EMPTY_LOAN_FORM } from '@/constants/form'
import type { LoanFormValues } from '@/types/form'
import { formValuesToLoanInput, loanToFormValues } from '@/utils/loan-form'
import { validatePrimeRate } from '@/utils/validation'
import { createLoanFormSchema } from './loan-form'

describe('validatePrimeRate', () => {
  it('accepts 0..50 and rejects missing, negative or excessive values', () => {
    expect(validatePrimeRate(6)).toBeNull()
    expect(validatePrimeRate(0)).toBeNull()
    expect(validatePrimeRate(null)).not.toBeNull()
    expect(validatePrimeRate(-0.1)).not.toBeNull()
    expect(validatePrimeRate(51)).not.toBeNull()
    expect(validatePrimeRate(NaN)).not.toBeNull()
  })
})

const valid: LoanFormValues = {
  ...EMPTY_LOAN_FORM,
  name: '  הלוואה לרכב ',
  lender: 'בנק',
  principal: 100_000,
  fixedAnnualRate: 6,
  durationMonths: 36,
}

const fieldErrors = (values: LoanFormValues, primeRate: number | null = 6) => {
  const result = createLoanFormSchema(primeRate).safeParse(values)
  return result.success ? [] : result.error.issues.map((i) => i.path.join('.'))
}

describe('formValuesToLoanInput — never persists stale incompatible values', () => {
  it('drops the prime spread for fixed-rate loans and vice versa', () => {
    expect(formValuesToLoanInput({ ...valid, primeSpread: 1.2 })).toMatchObject({ fixedAnnualRate: 6, primeSpread: null })
    expect(formValuesToLoanInput({ ...valid, annualInterestType: 'prime', primeSpread: -0.5 })).toMatchObject({ fixedAnnualRate: null, primeSpread: -0.5 })
  })

  it('derives the balloon from the repayment method', () => {
    const draft = { ...valid, balloonAmount: 40_000 }
    expect(formValuesToLoanInput({ ...draft, repaymentMethod: 'amortizing' }).balloonAmount).toBe(0)
    expect(formValuesToLoanInput({ ...draft, repaymentMethod: 'equal_principal' }).balloonAmount).toBe(0)
    expect(formValuesToLoanInput({ ...draft, repaymentMethod: 'full_balloon' }).balloonAmount).toBe(100_000)
    expect(formValuesToLoanInput({ ...draft, repaymentMethod: 'partial_balloon' }).balloonAmount).toBe(40_000)
  })

  it('zeros the penalty value when there is no penalty, defaults fees and trims text', () => {
    const input = formValuesToLoanInput({ ...valid, prepaymentPenaltyType: 'none', prepaymentPenaltyValue: 3, notes: '  x  ' })
    expect(input).toMatchObject({ prepaymentPenaltyValue: 0, upfrontFees: 0, name: 'הלוואה לרכב', notes: 'x' })
  })

  it('round-trips through loanToFormValues', () => {
    const input = formValuesToLoanInput({ ...valid, repaymentMethod: 'partial_balloon', balloonAmount: 30_000 })
    expect(formValuesToLoanInput(loanToFormValues(input))).toEqual(input)
  })
})

describe('createLoanFormSchema', () => {
  it('accepts a valid form and outputs a clean LoanInput', () => {
    const result = createLoanFormSchema(6).safeParse(valid)
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.name).toBe('הלוואה לרכב')
  })

  it('requires the core fields', () => {
    expect(fieldErrors({ ...EMPTY_LOAN_FORM })).toEqual(expect.arrayContaining(['name', 'lender', 'principal', 'durationMonths', 'fixedAnnualRate']))
  })

  it('requires a balloon only for partial balloon, and it must be below the principal', () => {
    expect(fieldErrors({ ...valid, repaymentMethod: 'partial_balloon' })).toContain('balloonAmount')
    expect(fieldErrors({ ...valid, repaymentMethod: 'partial_balloon', balloonAmount: 100_000 })).toContain('balloonAmount')
    expect(fieldErrors({ ...valid, repaymentMethod: 'amortizing', balloonAmount: 500_000 })).toEqual([])
  })

  it('rejects a negative effective prime rate but accepts negative spreads', () => {
    const prime = { ...valid, annualInterestType: 'prime' as const, fixedAnnualRate: null }
    expect(fieldErrors({ ...prime, primeSpread: -0.5 })).toEqual([])
    expect(fieldErrors({ ...prime, primeSpread: -7 })).toContain('primeSpread')
  })

  it('requires a configured prime rate for prime-linked loans', () => {
    expect(fieldErrors({ ...valid, annualInterestType: 'prime', primeSpread: 1 }, null)).toContain('primeSpread')
  })

  it('validates penalty values', () => {
    expect(fieldErrors({ ...valid, prepaymentPenaltyType: 'percentage' })).toContain('prepaymentPenaltyValue')
    expect(fieldErrors({ ...valid, prepaymentPenaltyType: 'percentage', prepaymentPenaltyValue: 150 })).toContain('prepaymentPenaltyValue')
    expect(fieldErrors({ ...valid, prepaymentPenaltyType: 'fixed', prepaymentPenaltyValue: 500 })).toEqual([])
  })

  it('rejects non-integer durations', () => {
    expect(fieldErrors({ ...valid, durationMonths: 12.5 })).toContain('durationMonths')
  })
})
