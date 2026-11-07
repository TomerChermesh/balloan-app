import { sumColumn } from '@/lib/loan-calculations'
import type { AmortizationDisplayRow } from '@/types/amortization'
import type { ScheduleRow } from '@/types/calculation'

/** Aggregates a monthly schedule into yearly rows (12-month chunks). */
export const toYearlyRows = (schedule: ScheduleRow[], highlightMonth?: number): AmortizationDisplayRow[] => {
  const rows: AmortizationDisplayRow[] = []
  for (let start = 0; start < schedule.length; start += 12) {
    const chunk = schedule.slice(start, start + 12)
    const first = chunk[0]
    const last = chunk[chunk.length - 1]
    rows.push({
      key: `y${start}`,
      label: `שנה ${start / 12 + 1} (${first.month}–${last.month})`,
      openingBalance: first.openingBalance,
      principalPaid: sumColumn(chunk, 'principalPaid'),
      interestPaid: sumColumn(chunk, 'interestPaid'),
      regularPayment: sumColumn(chunk, 'regularPayment'),
      balloonPaid: sumColumn(chunk, 'balloonPaid'),
      totalPayment: sumColumn(chunk, 'totalPayment'),
      closingBalance: last.closingBalance,
      highlight: highlightMonth !== undefined && highlightMonth >= first.month && highlightMonth <= last.month,
    })
  }
  return rows
}
