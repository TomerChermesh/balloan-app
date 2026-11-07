import { InfoIcon, type LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { Tooltip } from '@/components/ui/misc'
import { cn } from '@/utils/cn'

export interface MetricCardProps {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  info?: string
  icon?: LucideIcon
  emphasis?: boolean
  className?: string
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  hint,
  info,
  icon: Icon,
  emphasis = false,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-1.5 rounded-xl border bg-card p-4 shadow-[0_1px_2px_rgba(20,40,59,0.04)]',
        emphasis && 'border-primary/30 bg-accent/40',
        className,
      )}
    >
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {Icon && <Icon className="size-3.5" aria-hidden />}
        <span>{label}</span>
        {info && (
          <Tooltip content={info}>
            <button type="button" className="rounded-full text-muted-foreground/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none" aria-label={`מידע: ${label}`}>
              <InfoIcon className="size-3.5" />
            </button>
          </Tooltip>
        )}
      </div>
      <div className={cn('truncate text-xl font-semibold tracking-tight tabular-nums', emphasis && 'text-2xl text-navy')}>{value}</div>
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </div>
  )
}
