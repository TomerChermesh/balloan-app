import type * as React from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { REPAYMENT_METHOD_SHORT_LABELS } from '@/constants/labels'
import type { LoanCalculationOutcome } from '@/types/calculation'
import type { Loan } from '@/types/loan'
import { cn } from '@/utils/cn'
import { formatCurrency, formatMonths } from '@/utils/format'
import { InterestLabel } from './InterestLabel'
import { LoanActionsMenu } from './LoanActionsMenu'
import { OutcomeValue } from './OutcomeValue'

export interface LoanCardProps {
  loan: Loan
  outcome: LoanCalculationOutcome
  selected: boolean
  selectDisabled: boolean
  onToggleSelect: () => void
  onDuplicate: () => void
  onDelete: () => void
  pending: boolean
}

export const LoanCard: React.FC<LoanCardProps> = ({
  loan,
  outcome,
  selected,
  selectDisabled,
  onToggleSelect,
  onDuplicate,
  onDelete,
  pending,
}) => {
  const checkboxId = `select-card-${loan.id}`
  return (
    <article className={cn('rounded-xl border bg-card p-4 shadow-[0_1px_2px_rgba(20,40,59,0.04)] transition-colors', selected && 'border-primary/50 ring-1 ring-primary/30')}>
      <div className="flex items-start gap-3">
        <Checkbox id={checkboxId} checked={selected} disabled={selectDisabled && !selected} onCheckedChange={onToggleSelect} aria-label={`בחירת ${loan.name} להשוואה`} className="mt-1" />
        <div className="min-w-0 flex-1">
          <Link to={`/loans/${loan.id}`} className="block truncate font-semibold hover:text-primary focus-visible:underline focus-visible:outline-none">
            {loan.name}
          </Link>
          <p className="truncate text-sm text-muted-foreground">{loan.lender}</p>
        </div>
        <LoanActionsMenu loan={loan} pending={pending} onDuplicate={onDuplicate} onDelete={onDelete} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant="secondary">{REPAYMENT_METHOD_SHORT_LABELS[loan.repaymentMethod]}</Badge>
        <Badge variant="outline">
          <InterestLabel loan={loan} outcome={outcome} />
        </Badge>
        <Badge variant="outline">{formatMonths(loan.durationMonths)}</Badge>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm tabular-nums">
        <div>
          <dt className="text-xs text-muted-foreground">סכום</dt>
          <dd className="font-medium">{formatCurrency(loan.principal)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">תשלום חודשי ראשון</dt>
          <dd className="font-semibold text-navy">
            <OutcomeValue outcome={outcome} pick={(o) => o.calculation.metrics.initialRegularPayment} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">בלון סופי</dt>
          <dd className="font-medium">
            <OutcomeValue outcome={outcome} pick={(o) => o.calculation.metrics.balloonPayment} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">סך ריבית</dt>
          <dd className="font-medium">
            <OutcomeValue outcome={outcome} pick={(o) => o.calculation.metrics.totalInterest} />
          </dd>
        </div>
      </dl>
    </article>
  )
}
