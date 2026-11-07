import type * as React from 'react'
import { RadioGroup } from 'radix-ui'
import { INTEREST_TYPE_OPTIONS } from '@/constants/form'
import { INTEREST_TYPE_LABELS } from '@/constants/labels'
import type { InterestType } from '@/types/loan'
import { cn } from '@/utils/cn'

export interface InterestTypeSelectorProps {
  value: InterestType
  onChange: (v: InterestType) => void
  id?: string
}

export const InterestTypeSelector: React.FC<InterestTypeSelectorProps> = ({ value, onChange, id }) => {
  return (
    <RadioGroup.Root
      id={id}
      value={value}
      onValueChange={(v) => onChange(v as InterestType)}
      className="grid grid-cols-2 gap-2 rounded-xl bg-secondary p-1"
      aria-label="סוג ריבית"
      dir="rtl"
    >
      {INTEREST_TYPE_OPTIONS.map(({ value: v, icon: Icon, hint }) => (
        <RadioGroup.Item
          key={v}
          value={v}
          className={cn(
            'flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all outline-none',
            'hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30',
            'data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-sm',
          )}
        >
          <Icon className="size-4" aria-hidden />
          <span className="flex flex-col items-start leading-tight">
            <span>{INTEREST_TYPE_LABELS[v]}</span>
            <span className="hidden text-[11px] font-normal text-muted-foreground sm:block">{hint}</span>
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
