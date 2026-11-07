export const monthTickFormatter = (month: number): string => String(month)

/** Evenly stepped month ticks (category axes need explicit values for regular spacing). */
export const monthTicks = (firstMonth: number, lastMonth: number): number[] => {
  const span = lastMonth - firstMonth
  const step = span <= 12 ? 1 : span <= 24 ? 3 : span <= 60 ? 6 : span <= 120 ? 12 : span <= 240 ? 24 : 60
  const ticks = [firstMonth]
  for (let m = Math.ceil((firstMonth + 1) / step) * step; m <= lastMonth; m += step) ticks.push(m)
  return ticks
}
