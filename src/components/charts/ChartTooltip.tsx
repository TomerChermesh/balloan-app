import type * as React from 'react'
import type { ChartTooltipEntry } from '@/types/chart'
import { formatCurrency } from '@/utils/format'

export interface ChartTooltipProps {
  active?: boolean
  payload?: readonly ChartTooltipEntry[]
  label?: React.ReactNode
}

/** Hebrew RTL tooltip for Recharts. */
export const ChartTooltip: React.FC<ChartTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const entries = payload.filter((p) => p.value !== null && p.value !== undefined)
  if (!entries.length) return null
  return (
    <div dir="rtl" className="min-w-40 rounded-lg border bg-card px-3 py-2 text-xs shadow-lg">
      <div className="mb-1.5 font-medium">חודש {label}</div>
      <ul className="space-y-1">
        {entries.map((p) => (
          <li key={String(p.dataKey)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="size-2 rounded-full" style={{ background: p.color }} aria-hidden />
              {p.name}
            </span>
            <span className="font-medium tabular-nums">{formatCurrency(Number(p.value), { precise: true })}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
