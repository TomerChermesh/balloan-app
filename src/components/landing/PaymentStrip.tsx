import type * as React from 'react'
import type { ScheduleRow } from '@/types/calculation'
import { cn } from '@/utils/cn'

export interface PaymentStripProps {
  schedule: ScheduleRow[]
  /** Regular payment that maps to the full regular-bar height, shared across strips so they are comparable. */
  scaleMax: number
  className?: string
}

const WIDTH = 300
const HEIGHT = 64
const REGULAR_MAX = 26

/**
 * One bar per month. Regular payments share a scale; a balloon month is drawn to the top in the warning color,
 * because at true scale it would flatten every other bar.
 */
export const PaymentStrip: React.FC<PaymentStripProps> = ({ schedule, scaleMax, className }) => {
  const n = schedule.length
  const step = WIDTH / n
  const barW = Math.max(1, step - 1.5)
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className={cn('h-16 w-full', className)} aria-hidden>
      {schedule.map((row, i) => {
        const balloon = row.balloonPaid > 0
        const h = balloon ? HEIGHT : Math.max(2, (row.regularPayment / scaleMax) * REGULAR_MAX)
        // RTL reading order: month 1 on the right.
        const x = WIDTH - (i + 1) * step
        return <rect key={row.month} x={x} y={HEIGHT - h} width={barW} height={h} rx={0.75} className={balloon ? 'fill-chart-3' : 'fill-navy/70'} />
      })}
    </svg>
  )
}
