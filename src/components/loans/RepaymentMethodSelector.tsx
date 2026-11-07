import type * as React from 'react'
import { RadioGroup } from 'radix-ui'
import { REPAYMENT_METHOD_PROFILES } from '@/constants/form'
import { REPAYMENT_METHOD_DESCRIPTIONS, REPAYMENT_METHOD_LABELS } from '@/constants/labels'
import { REPAYMENT_METHODS } from '@/constants/loan'
import type { RepaymentMethod } from '@/types/loan'
import { cn } from '@/utils/cn'

export interface RepaymentMethodSelectorProps {
  value: RepaymentMethod
  onChange: (v: RepaymentMethod) => void
  id?: string
}

export const RepaymentMethodSelector: React.FC<RepaymentMethodSelectorProps> = ({ value, onChange, id }) => {
  return (
    <RadioGroup.Root
      id={id}
      value={value}
      onValueChange={(v) => onChange(v as RepaymentMethod)}
      className="grid gap-2 sm:grid-cols-2"
      aria-label="שיטת החזר"
      dir="rtl"
    >
      {REPAYMENT_METHODS.map((method) => (
        <RadioGroup.Item
          key={method}
          value={method}
          className={cn(
            'group flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-3 text-start transition-all outline-none',
            'hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/30',
            'data-[state=checked]:border-primary data-[state=checked]:bg-accent/50 data-[state=checked]:shadow-sm',
          )}
        >
          <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-input group-data-[state=checked]:border-primary">
            <RadioGroup.Indicator className="size-2 rounded-full bg-primary" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">{REPAYMENT_METHOD_LABELS[method]}</span>
              <span className="flex h-4 items-end gap-[2px]" dir="ltr" aria-hidden>
                {REPAYMENT_METHOD_PROFILES[method].map((h, i) => (
                  <span key={i} className="w-1 rounded-sm bg-primary/35 group-data-[state=checked]:bg-primary" style={{ height: `${h + 2}px` }} />
                ))}
              </span>
            </span>
            <span className="text-xs leading-relaxed text-muted-foreground">{REPAYMENT_METHOD_DESCRIPTIONS[method]}</span>
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
