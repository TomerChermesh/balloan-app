import type * as React from 'react'
import { Link } from 'react-router-dom'
import { Checkbox } from '@/components/ui/checkbox'
import { REPAYMENT_METHOD_SHORT_LABELS } from '@/constants/labels'
import type { LoanWithOutcome } from '@/types/calculation'
import type { Loan } from '@/types/loan'
import { cn } from '@/utils/cn'
import { formatCurrency, formatMonths } from '@/utils/format'
import { InterestLabel } from './InterestLabel'
import { LoanActionsMenu } from './LoanActionsMenu'
import { OutcomeValue } from './OutcomeValue'

export interface LoanTableProps {
  items: LoanWithOutcome[]
  selectedIds: ReadonlySet<string>
  maxSelected: number
  onToggleSelect: (id: string) => void
  onDuplicate: (loan: Loan) => void
  onDelete: (loan: Loan) => void
  pendingId: string | null
}

export const LoanTable: React.FC<LoanTableProps> = ({ items, selectedIds, maxSelected, onToggleSelect, onDuplicate, onDelete, pendingId }) => {
  const limitReached = selectedIds.size >= maxSelected
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-[0_1px_2px_rgba(20,40,59,0.04)]">
      <table className="w-full text-sm tabular-nums">
        <caption className="sr-only">ההצעות השמורות שלכם</caption>
        <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-10 px-3 py-3">
              <span className="sr-only">בחירה להשוואה</span>
            </th>
            <th scope="col" className="px-3 py-3 text-start font-medium">הצעה</th>
            <th scope="col" className="px-3 py-3 text-start font-medium">סכום</th>
            <th scope="col" className="px-3 py-3 text-start font-medium">ריבית</th>
            <th scope="col" className="px-3 py-3 text-start font-medium">שיטה</th>
            <th scope="col" className="px-3 py-3 text-start font-medium">תקופה</th>
            <th scope="col" className="px-3 py-3 text-start font-medium">תשלום ראשון</th>
            <th scope="col" className="px-3 py-3 text-start font-medium">בלון</th>
            <th scope="col" className="px-3 py-3 text-start font-medium">סך ריבית</th>
            <th scope="col" className="w-12 px-3 py-3">
              <span className="sr-only">פעולות</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ loan, outcome }) => {
            const selected = selectedIds.has(loan.id)
            return (
              <tr key={loan.id} className={cn('border-b last:border-0 hover:bg-muted/30', selected && 'bg-accent/40 hover:bg-accent/50')}>
                <td className="px-3 py-3">
                  <Checkbox
                    checked={selected}
                    disabled={limitReached && !selected}
                    onCheckedChange={() => onToggleSelect(loan.id)}
                    aria-label={`בחירת ${loan.name} להשוואה`}
                  />
                </td>
                <td className="max-w-56 px-3 py-3">
                  <Link to={`/loans/${loan.id}`} className="block truncate font-medium hover:text-primary focus-visible:underline focus-visible:outline-none">
                    {loan.name}
                  </Link>
                  <span className="block truncate text-xs text-muted-foreground">{loan.lender}</span>
                </td>
                <td className="px-3 py-3 whitespace-nowrap">{formatCurrency(loan.principal)}</td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <InterestLabel loan={loan} outcome={outcome} />
                </td>
                <td className="px-3 py-3 whitespace-nowrap">{REPAYMENT_METHOD_SHORT_LABELS[loan.repaymentMethod]}</td>
                <td className="px-3 py-3 whitespace-nowrap">{formatMonths(loan.durationMonths).split(' (')[0]}</td>
                <td className="px-3 py-3 font-semibold whitespace-nowrap text-navy">
                  <OutcomeValue outcome={outcome} pick={(o) => o.calculation.metrics.initialRegularPayment} />
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <OutcomeValue outcome={outcome} pick={(o) => o.calculation.metrics.balloonPayment} />
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <OutcomeValue outcome={outcome} pick={(o) => o.calculation.metrics.totalInterest} />
                </td>
                <td className="px-3 py-3">
                  <LoanActionsMenu loan={loan} pending={pendingId === loan.id} onDuplicate={() => onDuplicate(loan)} onDelete={() => onDelete(loan)} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
