import { SmartphoneIcon, XIcon } from 'lucide-react'
import type * as React from 'react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useInstall } from '@/hooks/use-install'
import { InstallSteps } from './InstallSteps'

/** הצעה קטנה להוסיף את Balloan למסך הבית. נעלמת אחרי התקנה, אחרי סגירה, ובדפדפנים שלא תומכים. */
export const InstallBanner: React.FC = () => {
  const { mode, canInstall, dismissed, promptInstall, dismiss } = useInstall()
  const [steps, setSteps] = useState(false)
  if (!canInstall || dismissed) return null
  const add = () => (mode === 'prompt' ? void promptInstall() : setSteps(true))

  return (
    <section aria-label="הוספה למסך הבית" className="mb-6 rounded-xl border border-primary/25 bg-accent/40 p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-card text-primary shadow-xs">
          <SmartphoneIcon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Balloan במסך הבית</p>
          <p className="text-sm text-muted-foreground">נפתח כמו אפליקציה, בלחיצה אחת.</p>
        </div>
        <Button size="sm" className="hidden sm:inline-flex" onClick={add}>
          הוספה למסך הבית
        </Button>
        <Button variant="ghost" size="icon-sm" className="self-start sm:self-center" onClick={dismiss} aria-label="לא עכשיו">
          <XIcon />
        </Button>
      </div>
      <Button className="mt-3 w-full sm:hidden" onClick={add}>
        הוספה למסך הבית
      </Button>
      <InstallSteps open={steps} onOpenChange={setSteps} />
    </section>
  )
}
