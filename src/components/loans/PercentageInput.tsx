import type * as React from 'react'
import { NumericInput, type NumericInputProps } from './NumericInput'

export type PercentageInputProps = Omit<NumericInputProps, 'suffix' | 'allowNegative'> & { signed?: boolean }

/**
 * Percentage-point input. With `signed`, renders a +/− toggle because mobile decimal keypads
 * usually have no minus key.
 */
export const PercentageInput: React.FC<PercentageInputProps> = ({ signed = false, value, onChange, disabled, ...props }) => {
  const isNegative = (value ?? 0) < 0 || Object.is(value, -0)
  return (
    <NumericInput
      maxDecimals={3}
      placeholder="0"
      {...props}
      value={value}
      onChange={onChange}
      disabled={disabled}
      allowNegative={signed}
      suffix="%"
      prefix={
        signed ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => value !== null && value !== undefined && value !== 0 && onChange(-value)}
            className="-ms-1.5 flex h-7 min-w-7 items-center justify-center rounded-md border bg-secondary px-1.5 font-semibold text-foreground transition-colors hover:bg-secondary/70 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-50"
            aria-label={isNegative ? 'מרווח שלילי — לחצו להפוך לחיובי' : 'מרווח חיובי — לחצו להפוך לשלילי'}
            title="החלפת סימן"
          >
            {isNegative ? '−' : '+'}
          </button>
        ) : undefined
      }
    />
  )
}
