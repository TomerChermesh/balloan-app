import type * as React from 'react'
import type { RepaymentMethod } from '@/types/loan'
import { CurrencyInput } from './CurrencyInput'
import type { NumericInputProps } from './NumericInput'

export type BalloonInputProps = Omit<NumericInputProps, 'value' | 'onChange'> & {
  method: RepaymentMethod
  principal: number | null
  value: number | null
  onChange: (v: number | null) => void
}

/**
 * Balloon amount field whose state depends on the repayment method:
 * partial balloon — editable; full balloon — read-only, equals principal; otherwise disabled at 0.
 * The draft value is kept untouched so switching methods back restores it.
 */
export const BalloonInput: React.FC<BalloonInputProps> = ({
  method,
  principal,
  value,
  onChange,
  ...props
}) => {
  if (method === 'partial_balloon') {
    return <CurrencyInput {...props} value={value} onChange={onChange} />
  }
  const display = method === 'full_balloon' ? principal : 0
  return <CurrencyInput {...props} value={display} onChange={() => {}} readOnly disabled={method !== 'full_balloon'} aria-readonly />
}
