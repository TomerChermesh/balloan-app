import type * as React from 'react'
import { NumericInput, type NumericInputProps } from './NumericInput'

export type CurrencyInputProps = Omit<NumericInputProps, 'suffix' | 'groupThousands' | 'allowNegative'>

export const CurrencyInput: React.FC<CurrencyInputProps> = (props) => {
  return <NumericInput maxDecimals={2} groupThousands suffix="₪" placeholder="0" {...props} />
}
