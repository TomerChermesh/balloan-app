import type * as React from 'react'
import { useState } from 'react'
import { RecentSignInRequiredError, deleteAccount } from '@/api/account'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface DeleteAccountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  email: string | null
}

/** Confirms, then deletes every offer, the settings, the profile and the sign-in account. */
export const DeleteAccountDialog: React.FC<DeleteAccountDialogProps> = ({ open, onOpenChange, email }) => {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setDeleting(true)
    setError(null)
    try {
      await deleteAccount()
      onOpenChange(false)
    } catch (e) {
      setError(
        e instanceof RecentSignInRequiredError
          ? 'ההצעות נמחקו. כדי למחוק גם את חשבון ההתחברות, התנתקו, התחברו שוב ונסו שוב.'
          : 'לא הצלחנו למחוק את החשבון. בדקו את החיבור ונסו שוב.',
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !deleting && onOpenChange(next)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>למחוק את החשבון?</DialogTitle>
          <DialogDescription>
            כל ההצעות, ההגדרות והפרופיל{email ? ` של ${email}` : ''} יימחקו מ-Balloan, וגם חשבון ההתחברות. אי אפשר לבטל את זה.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={deleting}>
            ביטול
          </Button>
          <Button variant="destructive" onClick={() => void run()} disabled={deleting}>
            {deleting ? 'מוחקים…' : 'מחיקת החשבון'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
