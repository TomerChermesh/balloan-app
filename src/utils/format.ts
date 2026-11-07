import type { PrepaymentPenaltyType } from '@/types/loan'

const currencyFormatter = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const currencyPreciseFormatter = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const numberFormatter = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 2 })
const compactFormatter = new Intl.NumberFormat('he-IL', { notation: 'compact', maximumFractionDigits: 1 })

/** Formats ILS. Whole shekels by default; `precise` shows agorot. Normalizes -0 to 0. */
export const formatCurrency = (value: number, { precise = false }: { precise?: boolean } = {}): string => {
  if (!Number.isFinite(value)) return '—'
  const v = Object.is(value, -0) ? 0 : value
  return (precise ? currencyPreciseFormatter : currencyFormatter).format(v)
}

export const formatCompactCurrency = (value: number): string => `₪${compactFormatter.format(value)}`

export const formatNumber = (value: number): string => (Number.isFinite(value) ? numberFormatter.format(value) : '—')

/** Formats percentage points. `signed` always shows + or − (useful for prime spreads). */
export const formatPercent = (value: number, { signed = false, digits = 2 }: { signed?: boolean; digits?: number } = {}): string => {
  if (!Number.isFinite(value)) return '—'
  const abs = Math.abs(value).toLocaleString('he-IL', { minimumFractionDigits: 0, maximumFractionDigits: digits })
  const sign = value < 0 ? '−' : signed && value > 0 ? '+' : ''
  return `${sign}${abs}%`
}

export const formatMonths = (months: number): string => {
  if (months === 1) return 'חודש אחד'
  const years = months / 12
  const base = `${months} חודשים`
  if (months >= 12 && Number.isInteger(years)) return `${base} (${years === 1 ? 'שנה' : years === 2 ? 'שנתיים' : `${years} שנים`})`
  return base
}

export const formatDate = (date: Date | null): string => {
  if (!date) return ''
  return date.toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const describePenalty = (type: PrepaymentPenaltyType, value: number): string => {
  switch (type) {
    case 'none':
      return 'ללא עמלה'
    case 'fixed':
      return formatCurrency(value)
    case 'percentage':
      return `${formatPercent(value)} מיתרת הקרן`
  }
}
