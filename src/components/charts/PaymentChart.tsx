import type * as React from 'react'
import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART_AXIS_PROPS, CHART_COLORS, CHART_Y_AXIS_CURRENCY_PROPS } from '@/constants/chart'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import type { LoanCalculation } from '@/types/calculation'
import { monthTickFormatter, monthTicks } from '@/utils/chart'
import { formatCurrency } from '@/utils/format'
import { ChartLegend } from './ChartLegend'
import { ChartTooltip } from './ChartTooltip'

export interface PaymentChartProps {
  calculation: LoanCalculation
  height?: number
}

/**
 * Regular monthly payments split into principal and interest. The balloon is shown as a note rather than
 * a bar, because a single huge bar would flatten every other month and hide the regular payment profile.
 */
export const PaymentChart: React.FC<PaymentChartProps> = ({ calculation, height = 240 }) => {
  const reducedMotion = usePrefersReducedMotion()
  const data = useMemo(
    () => calculation.schedule.map((r) => ({ month: r.month, principal: r.principalPaid, interest: r.interestPaid })),
    [calculation.schedule],
  )
  const balloon = calculation.metrics.balloonPayment

  return (
    <div>
      <div dir="ltr" role="img" aria-label="גרף התשלום החודשי הרגיל לפי קרן וריבית">
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap={data.length > 60 ? 0 : 1}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e3e8ee" vertical={false} />
            <XAxis dataKey="month" {...CHART_AXIS_PROPS} tickFormatter={monthTickFormatter} ticks={monthTicks(1, data.length)} interval={0} />
            <YAxis {...CHART_Y_AXIS_CURRENCY_PROPS} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(13,148,136,0.06)' }} />
            <Bar dataKey="principal" name="קרן" stackId="p" fill={CHART_COLORS[0]} isAnimationActive={!reducedMotion} />
            <Bar dataKey="interest" name="ריבית" stackId="p" fill={CHART_COLORS[2]} radius={[2, 2, 0, 0]} isAnimationActive={!reducedMotion} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ChartLegend
        items={[
          { name: 'קרן', color: CHART_COLORS[0] },
          { name: 'ריבית', color: CHART_COLORS[2] },
        ]}
      />
      {balloon > 0 && (
        <p className="mt-3 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          בנוסף, בחודש {calculation.metrics.durationMonths} משולם תשלום בלון של{' '}
          <strong className="text-foreground">{formatCurrency(balloon)}</strong> (לא מוצג בגרף כדי לשמור על קנה מידה קריא).
        </p>
      )}
    </div>
  )
}
