import type * as React from 'react'
import { useMemo } from 'react'
import { Area, AreaChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART_AXIS_PROPS, CHART_COLORS, CHART_Y_AXIS_CURRENCY_PROPS } from '@/constants/chart'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { buildComparisonSeries } from '@/lib/loan-calculations'
import type { ChartSeries } from '@/types/chart'
import { monthTickFormatter, monthTicks } from '@/utils/chart'
import { ChartLegend } from './ChartLegend'
import { ChartTooltip } from './ChartTooltip'

export interface BalanceChartProps {
  series: ChartSeries[]
  height?: number
  compact?: boolean
  horizonMonth?: number
}

/** Outstanding principal over time; a single loan renders as an area, several loans as lines. */
export const BalanceChart: React.FC<BalanceChartProps> = ({
  series,
  height = 260,
  compact = false,
  horizonMonth,
}) => {
  const reducedMotion = usePrefersReducedMotion()
  const data = useMemo(() => buildComparisonSeries(series.map((s) => ({ id: s.id, calculation: s.calculation })), 'balance'), [series])
  const single = series.length === 1
  const ticks = useMemo(() => (data.length ? monthTicks(data[0].month, data[data.length - 1].month) : undefined), [data])

  const common = (
    <>
      {!compact && <CartesianGrid strokeDasharray="3 3" stroke="#e3e8ee" vertical={false} />}
      <XAxis dataKey="month" {...CHART_AXIS_PROPS} tickFormatter={monthTickFormatter} hide={compact} ticks={ticks} interval={0} />
      <YAxis {...CHART_Y_AXIS_CURRENCY_PROPS} hide={compact} />
      <Tooltip content={<ChartTooltip />} />
      {horizonMonth !== undefined && <ReferenceLine x={horizonMonth} stroke="#0D9488" strokeDasharray="4 4" label={{ value: `חודש ${horizonMonth}`, fontSize: 11, fill: '#0D9488', position: 'insideTopRight' }} />}
    </>
  )

  return (
    <div dir="ltr" role="img" aria-label={`גרף יתרת קרן לאורך זמן עבור ${series.map((s) => s.name).join(', ')}`}>
      <ResponsiveContainer width="100%" height={height}>
        {single ? (
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`balance-fill-${series[0].id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS[0]} stopOpacity={0.25} />
                <stop offset="100%" stopColor={CHART_COLORS[0]} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            {common}
            <Area
              type="linear"
              dataKey={series[0].id}
              name={series[0].name}
              stroke={CHART_COLORS[0]}
              strokeWidth={2}
              fill={`url(#balance-fill-${series[0].id})`}
              isAnimationActive={!reducedMotion}
            />
          </AreaChart>
        ) : (
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            {common}
            {series.map((s, i) => (
              <Line
                key={s.id}
                type="linear"
                dataKey={s.id}
                name={s.name}
                stroke={CHART_COLORS[i % CHART_COLORS.length]}
                strokeWidth={2}
                dot={false}
                connectNulls={false}
                isAnimationActive={!reducedMotion}
              />
            ))}
          </LineChart>
        )}
      </ResponsiveContainer>
      {!single && <ChartLegend items={series.map((s, i) => ({ name: s.name, color: CHART_COLORS[i % CHART_COLORS.length] }))} />}
    </div>
  )
}
