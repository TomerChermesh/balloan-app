import { formatCompactCurrency } from '@/utils/format'

export const CHART_COLORS = ['#0D9488', '#14283B', '#E08A1E', '#7C5CD6'] as const

export const CHART_GRID_COLOR = '#e3e8ee'

export const CHART_AXIS_PROPS = {
  tick: { fontSize: 11, fill: '#5b6b7c' },
  tickLine: false,
  axisLine: { stroke: CHART_GRID_COLOR },
} as const

export const CHART_Y_AXIS_CURRENCY_PROPS = {
  ...CHART_AXIS_PROPS,
  axisLine: false,
  width: 56,
  tickFormatter: (v: number) => formatCompactCurrency(v),
} as const
