import type * as React from 'react'
import type { LoanCalculation } from '@/types/calculation'

/** A named loan calculation plotted as one line/area. */
export interface ChartSeries {
  id: string
  name: string
  calculation: LoanCalculation
}

/** One chart data point: the month plus a value per series id (null after that loan matures). */
export type SeriesPoint = { month: number } & Record<string, number | null>

export interface ChartTooltipEntry {
  name?: React.ReactNode
  value?: number | string | null
  color?: string
  dataKey?: string | number
}

export interface ChartLegendItem {
  name: string
  color: string
  dashed?: boolean
}
