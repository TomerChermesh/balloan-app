import { BarChart3Icon, ShieldCheckIcon, TimerResetIcon } from 'lucide-react'
import { MAX_COMPARE } from '@/constants/comparison'
import type { IconFeature } from '@/types/ui'

export const LOGIN_FEATURES: readonly IconFeature[] = [
  { icon: BarChart3Icon, text: `השוואה של עד ${MAX_COMPARE} הצעות זו לצד זו` },
  { icon: TimerResetIcon, text: 'סימולציית פירעון מוקדם ועמלות' },
  { icon: ShieldCheckIcon, text: 'הנתונים שלכם שמורים בחשבון פרטי' },
]
