import type * as React from 'react'
import { Tooltip } from '@/components/ui/misc'
import type { LoanCalculationOutcome, SuccessfulLoanCalculationOutcome } from '@/types/calculation'
import { formatCurrency } from '@/utils/format'

export interface OutcomeValueProps {
  outcome: LoanCalculationOutcome
  pick: (outcome: SuccessfulLoanCalculationOutcome) => number
}

/** Renders a metric from the calculation, or a short reason why it cannot be computed. */
export const OutcomeValue: React.FC<OutcomeValueProps> = ({ outcome, pick }) => {
  if (outcome.status === 'ok') return <>{formatCurrency(pick(outcome))}</>
  const message = outcome.status === 'missing-prime' ? 'יש להגדיר ריבית פריים לסימולציה' : outcome.issues.map((i) => i.message).join(' · ')
  return (
    <Tooltip content={message}>
      <span tabIndex={0} className="cursor-help text-muted-foreground underline decoration-dotted underline-offset-4">
        —
      </span>
    </Tooltip>
  )
}
