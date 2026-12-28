import { ShareIcon, SquarePlusIcon } from 'lucide-react'
import type * as React from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface InstallStepsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** שני הצעדים בספארי: ב-iOS אין כפתור התקנה שאתר יכול ללחוץ עליו. */
export const InstallSteps: React.FC<InstallStepsProps> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Balloan במסך הבית</DialogTitle>
        <DialogDescription>שתי לחיצות בספארי, ו-Balloan נפתח כמו אפליקציה.</DialogDescription>
      </DialogHeader>
      <ol className="space-y-3 text-[15px]">
        <li className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg border bg-muted/50 text-primary">
            <ShareIcon className="size-5" aria-hidden />
          </span>
          לוחצים על כפתור השיתוף בסרגל של ספארי
        </li>
        <li className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg border bg-muted/50 text-primary">
            <SquarePlusIcon className="size-5" aria-hidden />
          </span>
          גוללים ובוחרים ב&quot;הוספה למסך הבית&quot;
        </li>
      </ol>
      <p className="text-xs text-muted-foreground">
        לא רואים את האפשרות? פותחים את <span dir="ltr">balloan.tomerchermesh.com</span> בספארי ומנסים שוב.
      </p>
    </DialogContent>
  </Dialog>
)
