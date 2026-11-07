import type * as React from 'react'
import type { ChartLegendItem } from '@/types/chart'

export interface ChartLegendProps {
  items: ChartLegendItem[]
}

export const ChartLegend: React.FC<ChartLegendProps> = ({ items }) => {
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground" dir="rtl">
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: item.color, opacity: item.dashed ? 0.6 : 1 }} aria-hidden />
          {item.name}
        </li>
      ))}
    </ul>
  )
}
