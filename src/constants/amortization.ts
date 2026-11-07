import type { AmortizationColumn } from '@/types/amortization'

export const AMORTIZATION_COLUMNS: readonly AmortizationColumn[] = [
  { key: 'openingBalance', label: 'יתרת פתיחה' },
  { key: 'principalPaid', label: 'קרן' },
  { key: 'interestPaid', label: 'ריבית' },
  { key: 'regularPayment', label: 'תשלום רגיל' },
  { key: 'balloonPaid', label: 'בלון' },
  { key: 'totalPayment', label: 'סה״כ תשלום' },
  { key: 'closingBalance', label: 'יתרת סגירה' },
]
