import type { InterestType, PrepaymentPenaltyType, RepaymentMethod } from '@/types/loan'

export const INTEREST_TYPE_LABELS: Record<InterestType, string> = {
  fixed: 'ריבית קבועה',
  prime: 'צמודת פריים',
}

export const REPAYMENT_METHOD_LABELS: Record<RepaymentMethod, string> = {
  amortizing: 'שפיצר (תשלום חודשי קבוע)',
  partial_balloon: 'שפיצר עם בלון חלקי',
  full_balloon: 'בלון מלא (ריבית בלבד)',
  equal_principal: 'קרן שווה',
}

export const REPAYMENT_METHOD_SHORT_LABELS: Record<RepaymentMethod, string> = {
  amortizing: 'שפיצר',
  partial_balloon: 'בלון חלקי',
  full_balloon: 'בלון מלא',
  equal_principal: 'קרן שווה',
}

export const REPAYMENT_METHOD_DESCRIPTIONS: Record<RepaymentMethod, string> = {
  amortizing: 'תשלום חודשי קבוע הכולל קרן וריבית. הקרן נפרעת במלואה עד סוף התקופה.',
  partial_balloon: 'תשלום חודשי נמוך יותר, וחלק מהקרן (הבלון) משולם בתשלום אחד בסוף התקופה.',
  full_balloon: 'משלמים ריבית בלבד מדי חודש, וכל הקרן נפרעת בתשלום אחד בסוף התקופה.',
  equal_principal: 'החזר קרן קבוע מדי חודש בתוספת ריבית. התשלום הראשון הגבוה ביותר ויורד עם הזמן.',
}

export const PENALTY_TYPE_LABELS: Record<PrepaymentPenaltyType, string> = {
  none: 'ללא עמלה',
  fixed: 'סכום קבוע (₪)',
  percentage: 'אחוז מיתרת הקרן',
}
