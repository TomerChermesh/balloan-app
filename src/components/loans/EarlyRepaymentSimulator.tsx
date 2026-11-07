import { CheckCircle2Icon, InfoIcon } from 'lucide-react'
import type * as React from 'react'
import { useMemo } from 'react'
import { Label } from '@/components/ui/label'
import { MetricCard } from '@/components/ui/metric-card'
import { Alert } from '@/components/ui/misc'
import { Slider } from '@/components/ui/slider'
import { simulateEarlyRepayment } from '@/lib/loan-calculations'
import type { LoanCalculation } from '@/types/calculation'
import { describePenalty, formatCurrency } from '@/utils/format'
import { NumericInput } from './NumericInput'

export interface EarlyRepaymentSimulatorProps {
  calculation: LoanCalculation
  month: number
  onMonthChange: (month: number) => void
}

export const EarlyRepaymentSimulator: React.FC<EarlyRepaymentSimulatorProps> = ({
  calculation,
  month,
  onMonthChange,
}) => {
  const n = calculation.schedule.length
  const safeMonth = Math.min(Math.max(1, month), n)
  const result = useMemo(() => simulateEarlyRepayment(calculation, safeMonth), [calculation, safeMonth])
  const penalty = calculation.terms.prepaymentPenalty

  return (
    <div className="space-y-5">
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_140px]">
        <div className="space-y-3">
          <Label id="early-month-label">חודש הפירעון המוקדם</Label>
          <Slider
            value={[safeMonth]}
            min={1}
            max={n}
            step={1}
            onValueChange={([v]) => onMonthChange(v)}
            aria-labelledby="early-month-label"
            aria-label="חודש הפירעון המוקדם"
            dir="rtl"
            disabled={n <= 1}
          />
          <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>חודש 1</span>
            <span>חודש {n}</span>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="early-month-input" className="sr-only">
            מספר חודש
          </Label>
          <NumericInput
            id="early-month-input"
            value={safeMonth}
            maxDecimals={0}
            prefix="חודש"
            onChange={(v) => v !== null && onMonthChange(Math.min(Math.max(1, Math.round(v)), n))}
          />
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        ההנחה: התשלום המתוכנן של חודש {safeMonth} משולם תחילה, ומיד לאחריו נפרעת יתרת הקרן. עמלת פירעון מוקדם: {describePenalty(penalty.type, penalty.value)}.
      </p>

      {result.isMaturity ? (
        <Alert>
          <CheckCircle2Icon className="text-primary" />
          <span>זהו החודש האחרון — ההלוואה נפרעת במועדה כמתוכנן, ולכן אין עמלת פירעון מוקדם ואין חיסכון בריבית.</span>
        </Alert>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard emphasis label="סכום לסילוק" value={formatCurrency(result.payoffAmount, { precise: true })} hint={result.isMaturity ? 'אין יתרה לסילוק' : 'יתרת קרן + עמלה'} />
        <MetricCard label="יתרת קרן" value={formatCurrency(result.remainingPrincipal, { precise: true })} hint={`לאחר תשלום חודש ${safeMonth}`} />
        <MetricCard label="עמלת פירעון מוקדם" value={formatCurrency(result.penalty, { precise: true })} />
        <MetricCard label="חיסכון בריבית" value={formatCurrency(result.interestSaved)} hint={`חיסכון נטו אחרי עמלה: ${formatCurrency(result.netSavings)}`} />
        <MetricCard label="תשלומים ששולמו" value={formatCurrency(result.regularPaymentsMade)} hint={`${safeMonth} תשלומים מתוכננים`} />
        <MetricCard label="ריבית ששולמה" value={formatCurrency(result.interestPaidToDate)} hint={`מתוך ${formatCurrency(result.originalTotalInterest)} בלוח המלא`} />
        <MetricCard label="קרן ששולמה" value={formatCurrency(result.principalPaidToDate)} />
        <MetricCard
          label="סך תזרים יוצא"
          value={formatCurrency(result.totalCashOutflow)}
          hint={result.upfrontFees > 0 ? `כולל עמלות פתיחה ${formatCurrency(result.upfrontFees)}` : 'תשלומים + סילוק'}
          info="עמלות פתיחה, כל התשלומים המתוכננים עד חודש הפירעון (כולל), וסכום הסילוק."
        />
      </div>

      <Alert>
        <InfoIcon />
        <span>החישוב מבוסס על מודל עמלה מפושט ואינו משקף בהכרח את עמלת הפירעון המוקדם בפועל לפי הסכם ההלוואה (למשל עמלת היוון או עמלה תפעולית). פנו לגוף המלווה לקבלת דוח סילוק רשמי.</span>
      </Alert>
    </div>
  )
}
