import type * as React from 'react'
import { CalendarClockIcon, CoinsIcon, PackageOpenIcon, PercentIcon, ReceiptIcon, WalletIcon } from 'lucide-react'
import { MetricCard } from '@/components/ui/metric-card'
import type { LoanCalculation } from '@/types/calculation'
import { cn } from '@/utils/cn'
import { formatCurrency, formatPercent } from '@/utils/format'

export interface LoanSummaryProps {
  calculation: LoanCalculation
  className?: string
  columns?: 2 | 3
}

export const LoanSummary: React.FC<LoanSummaryProps> = ({ calculation, className, columns = 3 }) => {
  const m = calculation.metrics
  // The final-month rounding correction can shift an annuity's last payment by a few agorot; that isn't a varying payment.
  const varies = m.maxRegularPayment - m.initialRegularPayment > 1
  return (
    <div className={cn('grid grid-cols-2 gap-3', columns === 3 && 'lg:grid-cols-3', className)}>
      <MetricCard
        emphasis
        icon={WalletIcon}
        label="תשלום חודשי ראשון"
        value={formatCurrency(m.initialRegularPayment, { precise: true })}
        hint={varies ? `תשלום חודשי מרבי: ${formatCurrency(m.maxRegularPayment, { precise: true })}` : 'תשלום רגיל, ללא בלון'}
        info="התשלום החודשי הרגיל בחודש הראשון (קרן + ריבית), לא כולל תשלום בלון."
      />
      <MetricCard
        icon={CalendarClockIcon}
        label="תשלום בחודש האחרון"
        value={formatCurrency(m.finalMonthTotalPayment, { precise: true })}
        hint={m.balloonPayment > 0 ? `כולל בלון של ${formatCurrency(m.balloonPayment)}` : 'ללא בלון'}
        info="סך התשלום בחודש האחרון: התשלום הרגיל בתוספת תשלום הבלון, אם יש."
      />
      <MetricCard icon={PackageOpenIcon} label="תשלום בלון" value={formatCurrency(m.balloonPayment)} hint={m.balloonPayment > 0 ? 'משולם בסוף התקופה' : 'אין בלון'} />
      <MetricCard icon={PercentIcon} label="סך הריבית" value={formatCurrency(m.totalInterest)} hint={`ריבית שנתית ${formatPercent(m.annualRate)}`} />
      <MetricCard
        icon={CoinsIcon}
        label="עלות המימון הכוללת"
        value={formatCurrency(m.totalFinancingCost)}
        hint={m.totalFees > 0 ? `ריבית + עמלות ${formatCurrency(m.totalFees)}` : 'ריבית בלבד, ללא עמלות'}
        info="כל מה שמשלמים מעבר לקרן: ריבית ועמלות פתיחה."
      />
      <MetricCard
        icon={ReceiptIcon}
        label="סך כל התשלומים"
        value={formatCurrency(m.totalScheduledPaymentsWithFees)}
        hint="קרן + ריבית + עמלות"
      />
    </div>
  )
}
