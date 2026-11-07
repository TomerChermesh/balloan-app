import { InfoIcon, Loader2Icon } from 'lucide-react'
import type * as React from 'react'
import { useState } from 'react'
import { toast } from 'sonner'
import { savePrimeRate } from '@/api/settings'
import { PercentageInput } from '@/components/loans/PercentageInput'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/misc'
import { DEFAULT_PRIME_RATE, DEFAULT_PRIME_RATE_AS_OF } from '@/constants/prime'
import { useUserData } from '@/hooks/use-user-data'
import { getErrorMessage } from '@/utils/error'
import { formatDate, formatPercent } from '@/utils/format'
import { validatePrimeRate } from '@/utils/validation'

interface PrimeRateFormProps {
  onDone: () => void
}

/** Mounted only while the dialog is open, so the draft always starts from the saved value. */
const PrimeRateForm: React.FC<PrimeRateFormProps> = ({ onDone }) => {
  const { uid, settings, primeRate, isDefaultPrime } = useUserData()
  const [value, setValue] = useState<number | null>(primeRate)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (saving) return
    const validationError = validatePrimeRate(value)
    if (validationError || value === null) {
      setError(validationError)
      return
    }
    setSaving(true)
    try {
      await savePrimeRate(uid, value)
      toast.success('ריבית הפריים לסימולציה עודכנה')
      onDone()
    } catch (e) {
      toast.error(getErrorMessage(e))
      setSaving(false)
    }
  }

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        void handleSave()
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="prime-rate">ריבית פריים שנתית</Label>
        <PercentageInput
          id="prime-rate"
          value={value}
          onChange={(v) => {
            setValue(v)
            setError(null)
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'prime-rate-error' : undefined}
          autoFocus
        />
        {error && (
          <p id="prime-rate-error" className="text-xs text-destructive" role="alert">
            {error}
          </p>
        )}
        {settings?.updatedAt ? (
          <p className="text-xs text-muted-foreground">עודכן לאחרונה: {formatDate(settings.updatedAt)}</p>
        ) : (
          isDefaultPrime && (
            <p className="text-xs text-muted-foreground">
              ברירת מחדל: {formatPercent(DEFAULT_PRIME_RATE)} — ריבית הפריים בישראל נכון ל{DEFAULT_PRIME_RATE_AS_OF}.
            </p>
          )
        )}
      </div>
      <Alert>
        <InfoIcon />
        <span>
          בגרסה זו החישוב מניח שריבית הפריים נשארת קבועה לאורך כל תקופת ההלוואה. בפועל היא עשויה להשתנות. את הריבית העדכנית ניתן למצוא באתר בנק ישראל.
        </span>
      </Alert>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={saving}>
          ביטול
        </Button>
        <Button type="submit" disabled={saving}>
          {saving && <Loader2Icon className="animate-spin" />}
          שמירה
        </Button>
      </DialogFooter>
    </form>
  )
}

export interface PrimeRateDialogProps {
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export const PrimeRateDialog: React.FC<PrimeRateDialogProps> = ({
  children,
  open: controlledOpen,
  onOpenChange,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const open = controlledOpen ?? uncontrolledOpen
  const setOpen = (next: boolean) => {
    setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ריבית פריים לסימולציה</DialogTitle>
          <DialogDescription>
            ריבית הפריים משמשת לחישוב הלוואות צמודות פריים. זוהי <strong className="me-0.5 text-foreground">הנחת עבודה</strong>{' '}
            שאתם קובעים, ולא נתון שוק שמתעדכן אוטומטית.
          </DialogDescription>
        </DialogHeader>
        <PrimeRateForm onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
