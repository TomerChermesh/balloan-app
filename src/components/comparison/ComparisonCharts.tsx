import type * as React from 'react'
import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartLegend } from '@/components/charts/ChartLegend'
import { ChartTooltip } from '@/components/charts/ChartTooltip'
import { CHART_AXIS_PROPS, CHART_COLORS, CHART_Y_AXIS_CURRENCY_PROPS } from '@/constants/chart'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { buildComparisonSeries } from '@/lib/loan-calculations'
import type { ChartSeries, SeriesPoint } from '@/types/chart'
import { monthTickFormatter, monthTicks } from '@/utils/chart'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'

interface MultiLineChartProps {
  data: SeriesPoint[]
  series: ChartSeries[]
  horizonMonth?: number
  height?: number
  step?: boolean
  label: string
}

const MultiLineChart: React.FC<MultiLineChartProps> = ({ data, series, horizonMonth, height = 260, step = false, label }) => {
  const reducedMotion = usePrefersReducedMotion()
  return (
    <div dir="ltr" role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e3e8ee" vertical={false} />
          <XAxis dataKey="month" {...CHART_AXIS_PROPS} tickFormatter={monthTickFormatter} ticks={data.length ? monthTicks(data[0].month, data[data.length - 1].month) : undefined} interval={0} />
          <YAxis {...CHART_Y_AXIS_CURRENCY_PROPS} />
          <Tooltip content={<ChartTooltip />} />
          {horizonMonth !== undefined && <ReferenceLine x={horizonMonth} stroke="#0D9488" strokeDasharray="4 4" />}
          {series.map((s, i) => (
            <Line
              key={s.id}
              type={step ? 'stepAfter' : 'linear'}
              dataKey={s.id}
              name={s.name}
              stroke={CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={2}
              dot={false}
              isAnimationActive={!reducedMotion}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <ChartLegend items={series.map((s, i) => ({ name: s.name, color: CHART_COLORS[i % CHART_COLORS.length] }))} />
    </div>
  )
}

export interface OutflowChartProps {
  series: ChartSeries[]
  horizonMonth?: number
}

/**
 * Monthly cash outflow per offer. Balloons are excluded by default because one large final payment
 * compresses the scale and hides differences in regular payments; users can opt in.
 */
export const OutflowChart: React.FC<OutflowChartProps> = ({ series, horizonMonth }) => {
  const [includeBalloon, setIncludeBalloon] = useState(false)
  const data = useMemo(() => {
    const items = series.map((s) => ({ id: s.id, calculation: s.calculation }))
    if (includeBalloon) return buildComparisonSeries(items, 'payment')
    const maxN = Math.max(...series.map((s) => s.calculation.schedule.length))
    return Array.from({ length: maxN }, (_, i) => {
      const point: SeriesPoint = { month: i + 1 }
      for (const s of series) point[s.id] = s.calculation.schedule[i]?.regularPayment ?? null
      return point
    })
  }, [series, includeBalloon])
  const balloons = series.filter((s) => s.calculation.metrics.balloonPayment > 0)

  return (
    <div className="space-y-3">
      {balloons.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            בלונים:{' '}
            {balloons.map((s, i) => (
              <span key={s.id}>
                {i > 0 && ' · '}
                {s.name} — {formatCurrency(s.calculation.metrics.balloonPayment)} בחודש {s.calculation.metrics.durationMonths}
              </span>
            ))}
          </p>
          <div className="inline-flex rounded-lg bg-secondary p-0.5 text-xs" role="group" aria-label="הצגת תשלומי בלון בגרף">
            {[false, true].map((v) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={includeBalloon === v}
                onClick={() => setIncludeBalloon(v)}
                className={cn(
                  'cursor-pointer rounded-md px-3 py-1.5 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none',
                  includeBalloon === v ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {v ? 'כולל בלון' : 'תשלום רגיל בלבד'}
              </button>
            ))}
          </div>
        </div>
      )}
      <MultiLineChart data={data} series={series} horizonMonth={horizonMonth} step label="גרף תזרים יוצא חודשי לפי הצעה" />
    </div>
  )
}

export interface InterestChartProps {
  series: ChartSeries[]
  horizonMonth?: number
}

export const InterestChart: React.FC<InterestChartProps> = ({ series, horizonMonth }) => {
  const data = useMemo(() => buildComparisonSeries(series.map((s) => ({ id: s.id, calculation: s.calculation })), 'cumulativeInterest'), [series])
  return <MultiLineChart data={data} series={series} horizonMonth={horizonMonth} label="גרף ריבית מצטברת לפי הצעה" />
}
