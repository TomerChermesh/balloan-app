import type * as React from 'react'
import type { LoanCalculationOutcome } from '@/types/calculation'
import type { Loan } from '@/types/loan'
import { formatPercent } from '@/utils/format'

export interface InterestLabelProps {
  loan: Loan
  outcome: LoanCalculationOutcome
}

export const InterestLabel: React.FC<InterestLabelProps> = ({ loan, outcome }) => {
  if (loan.annualInterestType === 'fixed') {
    return (
      <span>
        {formatPercent(loan.fixedAnnualRate ?? 0)} <span className="text-xs text-muted-foreground">קבועה</span>
      </span>
    )
  }
  return (
    <span>
      <span className="ltr-nums">P{formatPercent(loan.primeSpread ?? 0, { signed: true })}</span>
      {outcome.status === 'ok' && <span className="text-xs text-muted-foreground"> ({formatPercent(outcome.calculation.metrics.annualRate)})</span>}
    </span>
  )
}
