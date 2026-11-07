import type { ScheduleMoneyColumn, ScheduleRow } from '@/types/calculation'

export type AmortizationView = 'monthly' | 'yearly'

/** A schedule row as displayed: a single month or an aggregated year. */
export interface AmortizationDisplayRow extends Omit<ScheduleRow, 'month'> {
  key: string
  label: string
  highlight: boolean
}

export interface AmortizationColumn {
  key: ScheduleMoneyColumn
  label: string
}
