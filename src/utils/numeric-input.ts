export const createGroupingFormatter = (maxDecimals: number): Intl.NumberFormat =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: maxDecimals, useGrouping: true })

/** Normalizes typed/pasted text to a plain decimal string (strips separators and symbols, unifies minus signs). */
export const sanitizeNumericText = (raw: string, allowNegative: boolean, maxDecimals: number): string => {
  let text = raw.replace(/[,\s₪%]/g, '').replace(/[٫]/g, '.').replace(/[−–]/g, '-')
  const negative = allowNegative && text.startsWith('-')
  text = text.replace(/[^\d.]/g, '')
  const [int, ...rest] = text.split('.')
  if (rest.length > 0) text = maxDecimals > 0 ? `${int}.${rest.join('').slice(0, maxDecimals)}` : int
  return (negative ? '-' : '') + text
}

export const parseNumericText = (text: string): number | null => {
  if (text === '' || text === '-' || text === '.' || text === '-.') return null
  const n = Number(text)
  return Number.isFinite(n) ? n : null
}
