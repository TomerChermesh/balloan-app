import type * as React from 'react'
import { useState } from 'react'
import { cn } from '@/utils/cn'
import { createGroupingFormatter, parseNumericText, sanitizeNumericText } from '@/utils/numeric-input'

export interface NumericInputProps extends Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'type' | 'prefix'> {
  value: number | null | undefined
  onChange: (value: number | null) => void
  allowNegative?: boolean
  maxDecimals?: number
  /** Group thousands when the field is not focused. */
  groupThousands?: boolean
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  /** Extra control rendered inside the field, before the suffix (e.g. a sign toggle). */
  addon?: React.ReactNode
}

/**
 * Text-based numeric input: shows raw digits while focused and a grouped value on blur, which avoids
 * caret jumps and the quirks of `type=number` (scroll-to-change, locale separators, `e` notation).
 */
export const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onChange,
  allowNegative = false,
  maxDecimals = 2,
  groupThousands = false,
  prefix,
  suffix,
  addon,
  className,
  onFocus,
  onBlur,
  disabled,
  readOnly,
  ...props
}) => {
  const [draft, setDraft] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)
  const hasValue = value !== null && value !== undefined && Number.isFinite(value)
  // The raw draft is only shown while focused; autofill or programmatic input without focus falls back to the formatted value.
  const display = focused && draft !== null ? draft : !hasValue ? '' : groupThousands ? createGroupingFormatter(maxDecimals).format(value) : String(value)

  return (
    <div
      dir="ltr"
      className={cn(
        'flex h-10 w-full items-center rounded-lg border border-input bg-card shadow-xs transition-[color,box-shadow]',
        'focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25',
        'has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-destructive/15',
        disabled && 'cursor-not-allowed bg-muted text-muted-foreground',
        readOnly && !disabled && 'bg-muted/60',
        className,
      )}
    >
      {prefix && <span className="ps-3 text-sm text-muted-foreground select-none">{prefix}</span>}
      <input
        {...props}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        disabled={disabled}
        readOnly={readOnly}
        value={display}
        onFocus={(e) => {
          setFocused(true)
          if (!readOnly) setDraft(hasValue ? String(value) : '')
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setFocused(false)
          setDraft(null)
          onBlur?.(e)
        }}
        onChange={(e) => {
          const next = sanitizeNumericText(e.target.value, allowNegative, maxDecimals)
          setDraft(next)
          onChange(parseNumericText(next))
        }}
        className="h-full w-full min-w-0 bg-transparent px-3 text-base tabular-nums outline-none disabled:cursor-not-allowed md:text-sm"
      />
      {addon}
      {suffix && <span className="pe-3 text-sm text-muted-foreground select-none">{suffix}</span>}
    </div>
  )
}
