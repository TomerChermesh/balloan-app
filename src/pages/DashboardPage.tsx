import { AlertTriangleIcon, BarChart3Icon, CoinsIcon, FileStackIcon, GitCompareArrowsIcon, PlusIcon, WalletIcon, XIcon } from 'lucide-react'
import type * as React from 'react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { PrimeRateDialog } from '@/components/layout/PrimeRateDialog'
import { ConfirmDeleteDialog } from '@/components/loans/ConfirmDeleteDialog'
import { LoanCard } from '@/components/loans/LoanCard'
import { LoanTable } from '@/components/loans/LoanTable'
import { Button } from '@/components/ui/button'
import { MetricCard } from '@/components/ui/metric-card'
import { Alert } from '@/components/ui/misc'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states'
import { MAX_COMPARE, MIN_COMPARE } from '@/constants/comparison'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useLoanActions } from '@/hooks/use-loan-actions'
import { useLoanCalculations } from '@/hooks/use-loan-calculations'
import { useUserData } from '@/hooks/use-user-data'
import type { Loan } from '@/types/loan'
import { getErrorMessage } from '@/utils/error'
import { formatCurrency } from '@/utils/format'
import { findLowestBy } from '@/utils/loan-metrics'

export const DashboardPage: React.FC = () => {
  useDocumentTitle('ההצעות שלי')
  const navigate = useNavigate()
  const { loans, loansError, retry, primeRate, settings } = useUserData()
  const items = useLoanCalculations(loans, primeRate)
  const { duplicate, remove, pendingId } = useLoanActions()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [toDelete, setToDelete] = useState<Loan | null>(null)

  // Drop selections for loans that no longer exist.
  const selectedIds = useMemo(() => new Set([...selected].filter((id) => loans?.some((l) => l.id === id))), [selected, loans])
  const lowestPayment = useMemo(() => findLowestBy(items, (m) => m.initialRegularPayment), [items])
  const lowestCost = useMemo(() => findLowestBy(items, (m) => m.totalFinancingCost), [items])
  const needsPrime = settings !== undefined && primeRate === null && items.some((i) => i.loan.annualInterestType === 'prime')

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set([...prev].filter((x) => selectedIds.has(x)))
      if (next.has(id)) next.delete(id)
      else if (next.size < MAX_COMPARE) next.add(id)
      return next
    })

  const goCompare = () => navigate(`/compare?ids=${[...selectedIds].join(',')}`)

  if (loansError) return <ErrorState message={getErrorMessage(loansError)} onRetry={retry} />
  if (loans === null) return <LoadingState variant="skeleton" label="טוען הצעות…" />

  if (loans.length === 0) {
    return (
      <EmptyState
        icon={FileStackIcon}
        title="עדיין אין הצעות שמורות"
        description={
          <>
            קיבלתם הצעת הלוואה מהבנק או מחברת אשראי? הוסיפו אותה כאן כדי לראות את התשלום החודשי, את סך הריבית ואת השפעת הבלון — ואז השוו בין
            הצעות.
          </>
        }
        className="py-20"
        action={
          <Button asChild size="lg">
            <Link to="/loans/new">
              <PlusIcon />
              הוספת ההצעה הראשונה
            </Link>
          </Button>
        }
      >
        <ol className="mt-4 grid w-full max-w-2xl gap-3 text-start text-sm sm:grid-cols-3">
          {['הזינו סכום, ריבית, תקופה ושיטת החזר', 'קבלו לוח סילוקין ועלות מימון מלאה', 'השוו בין 2–4 הצעות ובדקו פירעון מוקדם'].map((step, i) => (
            <li key={step} className="flex gap-3 rounded-lg bg-muted/50 p-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">{i + 1}</span>
              <span className="text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>
      </EmptyState>
    )
  }

  const listProps = {
    items,
    selectedIds,
    maxSelected: MAX_COMPARE,
    onToggleSelect: toggle,
    onDuplicate: (loan: Loan) => void duplicate(loan),
    onDelete: setToDelete,
    pendingId,
  }

  return (
    <>
      <PageHeader title="ההצעות שלי" description="כל הצעות ההלוואה ששמרתם, עם חישוב עדכני לפי הנתונים שהזנתם." />

      {needsPrime && (
        <Alert variant="warning" className="mb-6 items-center">
          <AlertTriangleIcon />
          <span className="flex-1">חלק מההצעות צמודות פריים. כדי לחשב אותן יש להגדיר ריבית פריים לסימולציה.</span>
          <PrimeRateDialog>
            <Button size="sm" variant="outline">
              הגדרת פריים
            </Button>
          </PrimeRateDialog>
        </Alert>
      )}

      <section aria-label="סיכום" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <MetricCard className="col-span-2 sm:col-span-1" icon={FileStackIcon} label="הצעות שמורות" value={loans.length} />
        <MetricCard
          icon={WalletIcon}
          label="התשלום החודשי הראשון הנמוך"
          value={lowestPayment ? formatCurrency(lowestPayment.value) : '—'}
          hint={lowestPayment?.loan.name}
          info="תשלום חודשי נמוך אינו בהכרח זול יותר — לעתים הוא נובע מבלון גדול או מתקופה ארוכה."
        />
        <MetricCard
          icon={CoinsIcon}
          label="עלות המימון הנמוכה"
          value={lowestCost ? formatCurrency(lowestCost.value) : '—'}
          hint={lowestCost?.loan.name}
          info="ריבית + עמלות. השוואה הוגנת רק בין הצעות בסכום ובתקופה דומים."
        />
        <div className="col-span-2 flex flex-col justify-between gap-3 rounded-xl border border-primary/25 bg-accent/40 p-4 sm:col-span-3 lg:col-span-1">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-accent-foreground">
              <BarChart3Icon className="size-3.5" aria-hidden />
              השוואת הצעות
            </div>
            <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
              {selectedIds.size === 0 ? `סמנו ${MIN_COMPARE}–${MAX_COMPARE} הצעות ברשימה` : `נבחרו ${selectedIds.size} מתוך ${MAX_COMPARE} לכל היותר`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button className="flex-1" disabled={selectedIds.size < 2} onClick={goCompare}>
              <GitCompareArrowsIcon />
              השוואה
            </Button>
            {selectedIds.size > 0 && (
              <Button variant="ghost" size="icon" onClick={() => setSelected(new Set())} aria-label="ניקוי הבחירה">
                <XIcon />
              </Button>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="loans-heading">
        <h2 id="loans-heading" className="mb-3 text-lg font-semibold">
          כל ההצעות
        </h2>
        <div className="hidden md:block">
          <LoanTable {...listProps} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:hidden">
          {items.map(({ loan, outcome }) => (
            <LoanCard
              key={loan.id}
              loan={loan}
              outcome={outcome}
              selected={selectedIds.has(loan.id)}
              selectDisabled={selectedIds.size >= MAX_COMPARE}
              onToggleSelect={() => toggle(loan.id)}
              onDuplicate={() => void duplicate(loan)}
              onDelete={() => setToDelete(loan)}
              pending={pendingId === loan.id}
            />
          ))}
        </div>
      </section>

      {selectedIds.size >= 2 && (
        <div className="fixed inset-x-4 bottom-4 z-30 md:hidden">
          <Button className="w-full shadow-lg" size="lg" onClick={goCompare}>
            <GitCompareArrowsIcon />
            השוואת {selectedIds.size} הצעות
          </Button>
        </div>
      )}

      <ConfirmDeleteDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        loanName={toDelete?.name ?? ''}
        pending={toDelete !== null && pendingId === toDelete.id}
        onConfirm={async () => {
          if (!toDelete) return
          const ok = await remove(toDelete)
          if (ok) setToDelete(null)
        }}
      />
    </>
  )
}
