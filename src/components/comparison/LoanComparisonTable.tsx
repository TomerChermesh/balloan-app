import { ArrowDownIcon } from 'lucide-react'
import type * as React from 'react'
import { Link } from 'react-router-dom'
import { CHART_COLORS } from '@/constants/chart'
import { REPAYMENT_METHOD_SHORT_LABELS } from '@/constants/labels'
import type { ComparisonMetricDef, ComparisonResult } from '@/types/comparison'
import type { Loan } from '@/types/loan'
import { cn } from '@/utils/cn'
import { formatCurrency, formatMonths, formatPercent } from '@/utils/format'

export interface LoanComparisonTableProps {
  loans: Loan[]
  result: ComparisonResult
  horizonMonth: number
}

export const LoanComparisonTable: React.FC<LoanComparisonTableProps> = ({ loans, result, horizonMonth }) => {
  const byId = new Map(loans.map((l) => [l.id, l]))
  const money = (v: number) => formatCurrency(v)

  const metrics: ComparisonMetricDef[] = [
    { label: 'סכום ההלוואה', render: (r) => money(r.principal) },
    { label: 'ריבית שנתית אפקטיבית', metric: 'annualRate', render: (r) => formatPercent(r.annualRate) },
    { label: 'תקופה', render: (r) => formatMonths(r.durationMonths) },
    { label: 'שיטת החזר', render: (_r, l) => REPAYMENT_METHOD_SHORT_LABELS[l.repaymentMethod] },
    { label: 'תשלום חודשי ראשון', metric: 'initialRegularPayment', render: (r) => money(r.initialRegularPayment) },
    { label: 'תשלום חודשי רגיל מרבי', metric: 'maxRegularPayment', render: (r) => money(r.maxRegularPayment) },
    { label: 'סכום בלון', metric: 'balloonPayment', render: (r) => money(r.balloonPayment) },
    { label: 'סך ריבית', metric: 'totalInterest', render: (r) => money(r.totalInterest) },
    { label: 'עלות מימון כוללת', description: 'ריבית + עמלות', metric: 'totalFinancingCost', render: (r) => money(r.totalFinancingCost) },
    { label: 'סך כל התשלומים', description: 'כולל קרן ועמלות', metric: 'totalScheduledPaymentsWithFees', render: (r) => money(r.totalScheduledPaymentsWithFees) },
    {
      label: `יתרת קרן בחודש ${horizonMonth}`,
      metric: 'outstandingAtHorizon',
      render: (r) => (r.durationMonths <= horizonMonth ? <span className="text-muted-foreground">נפרעה (₪0)</span> : money(r.outstandingAtHorizon)),
    },
    {
      label: `סכום סילוק מוקדם בחודש ${horizonMonth}`,
      description: 'יתרה + עמלת פירעון',
      metric: 'payoffAtHorizon',
      render: (r) => (r.payoffAtHorizon === null ? <span className="text-muted-foreground">ההלוואה הסתיימה</span> : money(r.payoffAtHorizon)),
    },
  ]

  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-[0_1px_2px_rgba(20,40,59,0.04)]">
      <table className="w-full min-w-[560px] text-sm tabular-nums">
        <caption className="sr-only">השוואת הצעות זו לצד זו. ערכים מודגשים הם הנמוכים ביותר במדד הרלוונטי.</caption>
        <thead>
          <tr className="border-b bg-muted/50">
            <th scope="col" className="sticky start-0 z-10 bg-muted px-4 py-3 text-start text-xs font-medium text-muted-foreground">
              מדד
            </th>
            {result.rows.map((row, i) => {
              const loan = byId.get(row.id)!
              return (
                <th key={row.id} scope="col" className="min-w-36 px-4 py-3 text-start align-bottom">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} aria-hidden />
                    <Link to={`/loans/${loan.id}`} className="truncate font-semibold hover:text-primary focus-visible:underline focus-visible:outline-none">
                      {loan.name}
                    </Link>
                  </span>
                  <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{loan.lender}</span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {metrics.map((m) => {
            const minIds = m.metric ? result.minima[m.metric] : []
            return (
              <tr key={m.label} className="border-b last:border-0">
                <th scope="row" className="sticky start-0 z-10 bg-card px-4 py-3 text-start font-normal">
                  <span className="block text-sm text-foreground">{m.label}</span>
                  {m.description && <span className="block text-xs text-muted-foreground">{m.description}</span>}
                </th>
                {result.rows.map((row) => {
                  const isMin = minIds.includes(row.id)
                  return (
                    <td key={row.id} className={cn('px-4 py-3 whitespace-nowrap', isMin && 'bg-accent/50 font-semibold text-accent-foreground')}>
                      <span className="inline-flex items-center gap-1">
                        {m.render(row, byId.get(row.id)!)}
                        {isMin && (
                          <>
                            <ArrowDownIcon className="size-3.5" aria-hidden />
                            <span className="sr-only">(הנמוך ביותר)</span>
                          </>
                        )}
                      </span>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
