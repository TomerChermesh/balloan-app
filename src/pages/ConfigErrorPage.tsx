import type * as React from 'react'
import { SettingsIcon } from 'lucide-react'
import { BalloanLogo } from '@/components/layout/BalloanLogo'
import { EmptyState } from '@/components/ui/states'

/** Shown when Firebase environment variables are missing, instead of crashing. */
export const ConfigErrorPage: React.FC = () => {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-8 px-4">
      <BalloanLogo size="lg" />
      <EmptyState
        icon={SettingsIcon}
        title="האפליקציה עדיין לא מוגדרת"
        className="w-full"
        description={
          <>
            חסרים פרטי ההתחברות ל-Firebase. העתיקו את <code dir="ltr" className="rounded bg-muted px-1">.env.example</code> לקובץ{' '}
            <code dir="ltr" className="rounded bg-muted px-1">.env.local</code>, מלאו את ערכי <code dir="ltr">VITE_FIREBASE_*</code> והפעילו מחדש את שרת
            הפיתוח. הוראות מלאות בקובץ README.
          </>
        }
      />
    </main>
  )
}
