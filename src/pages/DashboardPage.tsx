import { AlertTriangleIcon, FileStackIcon, GitCompareArrowsIcon, PlusIcon, XIcon } from 'lucide-react'
import type * as React from 'react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { InstallBanner } from '@/components/layout/InstallBanner'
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
            הוסיפו הצעה שקיבלתם מבנק או מחברת אשראי, ותראו את התשלום החודשי, את סך הריבית ואת מה שהבלון עושה לעלות. מהצעה שנייה אפשר כבר להשוות.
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
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          תצטרכו את הסכום, הריבית, התקופה ושיטת ההחזר. עמלות ובלון אפשר להוסיף אם יש.
        </p>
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
      <PageHeader title="ההצעות שלי" description="כל ההצעות ששמרתם, מחושבות מחדש בכל פעם שמשהו משתנה." />

      {needsPrime && (
        <Alert variant="warning" className="mb-6 items-center">
          <AlertTriangleIcon />
          <span className="flex-1">חלק מההצעות צמודות פריים. הגדירו ריבית פריים כדי לראות את החישוב שלהן.</span>
          <PrimeRateDialog>
            <Button size="sm" variant="outline">
              הגדרת פריים
            </Button>
          </PrimeRateDialog>
        </Alert>
      )}

      <InstallBanner />

      <section aria-label="סיכום" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <MetricCard className="col-span-2 sm:col-span-1" label="הצעות שמורות" value={loans.length} />
        <MetricCard
          label="התשלום הראשון הנמוך ביותר"
          value={lowestPayment ? formatCurrency(lowestPayment.value) : '—'}
          hint={lowestPayment?.loan.name}
          info="תשלום חודשי נמוך אינו בהכרח זול יותר — לעתים הוא נובע מבלון גדול או מתקופה ארוכה."
        />
        <MetricCard
          label="עלות המימון הנמוכה ביותר"
          value={lowestCost ? formatCurrency(lowestCost.value) : '—'}
          hint={lowestCost?.loan.name}
          info="ריבית + עמלות. השוואה הוגנת רק בין הצעות בסכום ובתקופה דומים."
        />
        <div className="col-span-2 flex flex-col justify-between gap-3 rounded-xl border border-primary/25 bg-accent/40 p-4 sm:col-span-3 lg:col-span-1">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-accent-foreground">
              השוואת הצעות
            </div>
            <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
              {selectedIds.size === 0 ? `סמנו ${MIN_COMPARE}–${MAX_COMPARE} הצעות ברשימה` : `סימנתם ${selectedIds.size} (עד ${MAX_COMPARE})`}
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
