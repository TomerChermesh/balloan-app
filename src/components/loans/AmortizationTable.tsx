import type * as React from 'react'
import { useMemo, useState } from 'react'
import { AMORTIZATION_COLUMNS } from '@/constants/amortization'
import { sumColumn } from '@/lib/loan-calculations'
import type { AmortizationDisplayRow, AmortizationView } from '@/types/amortization'
import type { LoanCalculation } from '@/types/calculation'
import { toYearlyRows } from '@/utils/amortization'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'

export interface AmortizationTableProps {
  calculation: LoanCalculation
  highlightMonth?: number
}

export const AmortizationTable: React.FC<AmortizationTableProps> = ({ calculation, highlightMonth }) => {
  const { schedule } = calculation
  const [view, setView] = useState<AmortizationView>(schedule.length > 36 ? 'yearly' : 'monthly')
  const rows = useMemo<AmortizationDisplayRow[]>(
    () =>
      view === 'yearly'
        ? toYearlyRows(schedule, highlightMonth)
        : schedule.map(({ month, ...rest }) => ({ ...rest, key: `m${month}`, label: String(month), highlight: month === highlightMonth })),
    [schedule, view, highlightMonth],
  )
  const totals = useMemo(
    () => ({
      principalPaid: sumColumn(schedule, 'principalPaid'),
      interestPaid: sumColumn(schedule, 'interestPaid'),
      regularPayment: sumColumn(schedule, 'regularPayment'),
      balloonPaid: sumColumn(schedule, 'balloonPaid'),
      totalPayment: sumColumn(schedule, 'totalPayment'),
    }),
    [schedule],
  )
  const hasBalloon = totals.balloonPaid > 0
  const columns = AMORTIZATION_COLUMNS.filter((c) => hasBalloon || c.key !== 'balloonPaid')

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {schedule.length} תשלומים · סכומים מעוגלים לאגורה, הפרש העיגול מתוקן בתשלום האחרון
        </p>
        <div className="inline-flex rounded-lg bg-secondary p-0.5 text-xs" role="group" aria-label="תצוגת לוח הסילוקין">
          {(['monthly', 'yearly'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                'cursor-pointer rounded-md px-3 py-1.5 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none',
                view === v ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {v === 'monthly' ? 'חודשי' : 'שנתי'}
            </button>
          ))}
        </div>
      </div>
      <div className="max-h-[480px] overflow-auto rounded-lg border" tabIndex={0} aria-label="לוח סילוקין">
        <table className="w-full min-w-[640px] border-collapse text-sm tabular-nums">
          <caption className="sr-only">לוח סילוקין {view === 'monthly' ? 'חודשי' : 'שנתי'}</caption>
          <thead className="sticky top-0 z-10 bg-muted text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2.5 text-start font-medium">
                {view === 'monthly' ? 'חודש' : 'תקופה'}
              </th>
              {columns.map((c) => (
                <th key={c.key} scope="col" className="px-3 py-2.5 text-start font-medium whitespace-nowrap">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className={cn('border-t hover:bg-muted/40', row.highlight && 'bg-accent/60 hover:bg-accent/70', row.balloonPaid > 0 && 'font-medium')}>
                <th scope="row" className="px-3 py-2 text-start font-medium whitespace-nowrap">
                  {row.label}
                </th>
                {columns.map((c) => (
                  <td key={c.key} className={cn('px-3 py-2 whitespace-nowrap', c.key === 'balloonPaid' && row.balloonPaid > 0 && 'text-primary')}>
                    {formatCurrency(row[c.key], { precise: true })}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot className="sticky bottom-0 bg-muted font-semibold">
            <tr className="border-t">
              <th scope="row" className="px-3 py-2.5 text-start">
                סה״כ
              </th>
              {columns.map((c) => (
                <td key={c.key} className="px-3 py-2.5 whitespace-nowrap">
                  {c.key in totals ? formatCurrency(totals[c.key as keyof typeof totals], { precise: true }) : ''}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
