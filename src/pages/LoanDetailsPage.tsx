import { AlertTriangleIcon, CopyIcon, Loader2Icon, PencilIcon, Trash2Icon } from 'lucide-react'
import type * as React from 'react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BalanceChart } from '@/components/charts/BalanceChart'
import { PaymentChart } from '@/components/charts/PaymentChart'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { PrimeRateDialog } from '@/components/layout/PrimeRateDialog'
import { AmortizationTable } from '@/components/loans/AmortizationTable'
import { ConfirmDeleteDialog } from '@/components/loans/ConfirmDeleteDialog'
import { EarlyRepaymentSimulator } from '@/components/loans/EarlyRepaymentSimulator'
import { LoanSummary } from '@/components/loans/LoanSummary'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { INTEREST_TYPE_LABELS, REPAYMENT_METHOD_LABELS, REPAYMENT_METHOD_SHORT_LABELS } from '@/constants/labels'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useLoanActions } from '@/hooks/use-loan-actions'
import { useUserData } from '@/hooks/use-user-data'
import { calculateLoanInput } from '@/lib/loan-calculations'
import type { LoanCalculation } from '@/types/calculation'
import type { Loan } from '@/types/loan'
import { getErrorMessage } from '@/utils/error'
import { describePenalty, formatCurrency, formatDate, formatMonths, formatPercent } from '@/utils/format'

interface ParamRowProps {
  label: string
  children: React.ReactNode
}

const ParamRow: React.FC<ParamRowProps> = ({ label, children }) => {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b py-2.5 last:border-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-end text-sm font-medium tabular-nums">{children}</dd>
    </div>
  )
}

interface LoanParametersProps {
  loan: Loan
  calculation: LoanCalculation | null
  primeRate: number | null
}

const LoanParameters: React.FC<LoanParametersProps> = ({ loan, calculation, primeRate }) => {
  return (
    <dl>
      <ParamRow label="סכום ההלוואה">{formatCurrency(loan.principal, { precise: true })}</ParamRow>
      <ParamRow label="סוג ריבית">{INTEREST_TYPE_LABELS[loan.annualInterestType]}</ParamRow>
      {loan.annualInterestType === 'fixed' ? (
        <ParamRow label="ריבית שנתית">{formatPercent(loan.fixedAnnualRate ?? 0)}</ParamRow>
      ) : (
        <>
          <ParamRow label="מרווח מהפריים">
            <span className="ltr-nums">{formatPercent(loan.primeSpread ?? 0, { signed: true })}</span>
          </ParamRow>
          <ParamRow label="ריבית אפקטיבית (סימולציה)">
            {calculation ? (
              <>
                {formatPercent(calculation.metrics.annualRate)}
                <span className="block text-xs font-normal text-muted-foreground">בהנחת פריים {primeRate !== null ? formatPercent(primeRate) : '—'} קבוע</span>
              </>
            ) : (
              '—'
            )}
          </ParamRow>
        </>
      )}
      <ParamRow label="שיטת החזר">{REPAYMENT_METHOD_LABELS[loan.repaymentMethod]}</ParamRow>
      <ParamRow label="תקופה">{formatMonths(loan.durationMonths)}</ParamRow>
      <ParamRow label="סכום בלון">{formatCurrency(loan.balloonAmount, { precise: true })}</ParamRow>
      <ParamRow label="עמלות פתיחה">{formatCurrency(loan.upfrontFees, { precise: true })}</ParamRow>
      <ParamRow label="עמלת פירעון מוקדם">{describePenalty(loan.prepaymentPenaltyType, loan.prepaymentPenaltyValue)}</ParamRow>
      {loan.updatedAt && <ParamRow label="עודכן">{formatDate(loan.updatedAt)}</ParamRow>}
    </dl>
  )
}

interface PaymentBreakdownProps {
  calculation: LoanCalculation
}

const PaymentBreakdown: React.FC<PaymentBreakdownProps> = ({ calculation }) => {
  const first = calculation.schedule[0]
  const last = calculation.schedule[calculation.schedule.length - 1]
  const rows: { label: string; row: typeof first }[] = [{ label: 'חודש ראשון', row: first }]
  if (calculation.schedule.length > 1) rows.push({ label: `חודש אחרון (${last.month})`, row: last })
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rows.map(({ label, row }) => {
        const total = row.totalPayment || 1
        return (
          <div key={label} className="rounded-lg border p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <span className="text-lg font-semibold tabular-nums">{formatCurrency(row.totalPayment, { precise: true })}</span>
            </div>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div className="bg-chart-1" style={{ width: `${(row.principalPaid / total) * 100}%` }} />
              <div className="bg-chart-3" style={{ width: `${(row.interestPaid / total) * 100}%` }} />
              <div className="bg-chart-2" style={{ width: `${(row.balloonPaid / total) * 100}%` }} />
            </div>
            <dl className="mt-3 space-y-1 text-sm tabular-nums">
              <div className="flex justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-chart-1" aria-hidden />
                  קרן
                </dt>
                <dd>{formatCurrency(row.principalPaid, { precise: true })}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-chart-3" aria-hidden />
                  ריבית
                </dt>
                <dd>{formatCurrency(row.interestPaid, { precise: true })}</dd>
              </div>
              {row.balloonPaid > 0 && (
                <div className="flex justify-between">
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2 rounded-full bg-chart-2" aria-hidden />
                    בלון
                  </dt>
                  <dd>{formatCurrency(row.balloonPaid, { precise: true })}</dd>
                </div>
              )}
            </dl>
          </div>
        )
      })}
    </div>
  )
}

export const LoanDetailsPage: React.FC = () => {
  const { loanId = '' } = useParams()
  const navigate = useNavigate()
  const { loans, loansError, retry, primeRate } = useUserData()
  const { duplicate, remove, pendingId } = useLoanActions()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [earlyMonth, setEarlyMonth] = useState<number | null>(null)
  const loan = loans?.find((l) => l.id === loanId)
  useDocumentTitle(loan?.name ?? 'פרטי הצעה')

  const outcome = useMemo(() => (loan ? calculateLoanInput(loan, primeRate) : null), [loan, primeRate])
  const calculation = outcome?.status === 'ok' ? outcome.calculation : null

  if (loansError) return <ErrorState message={getErrorMessage(loansError)} onRetry={retry} />
  if (loans === null) return <LoadingState variant="skeleton" />
  if (!loan) {
    return (
      <ErrorState
        title="ההצעה לא נמצאה"
        message="ייתכן שההצעה נמחקה או שהקישור שגוי."
        action={
          <Button asChild>
            <Link to="/dashboard">חזרה להצעות</Link>
          </Button>
        }
      />
    )
  }

  const pending = pendingId === loan.id
  const n = calculation?.schedule.length ?? 1
  const month = Math.min(earlyMonth ?? Math.min(12, n), n)

  return (
    <>
      <PageHeader
        back={<BackLink to="/dashboard" label="חזרה להצעות" />}
        title={loan.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>{loan.lender}</span>
            <Badge variant="secondary">{REPAYMENT_METHOD_SHORT_LABELS[loan.repaymentMethod]}</Badge>
            <Badge variant="outline">{INTEREST_TYPE_LABELS[loan.annualInterestType]}</Badge>
          </span>
        }
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`/loans/${loan.id}/edit`}>
                <PencilIcon />
                עריכה
              </Link>
            </Button>
            <Button
              variant="outline"
              disabled={pending}
              onClick={async () => {
                const id = await duplicate(loan)
                if (id) navigate(`/loans/${id}`)
              }}
            >
              {pending ? <Loader2Icon className="animate-spin" /> : <CopyIcon />}
              שכפול
            </Button>
            <Button variant="outline" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setConfirmOpen(true)} disabled={pending}>
              <Trash2Icon />
              מחיקה
            </Button>
          </>
        }
      />

      {outcome?.status === 'missing-prime' && (
        <Alert variant="warning" className="mb-6 items-center">
          <AlertTriangleIcon />
          <span className="flex-1">זוהי הלוואה צמודת פריים. כדי לחשב אותה יש להגדיר ריבית פריים לסימולציה.</span>
          <PrimeRateDialog>
            <Button size="sm" variant="outline">
              הגדרת פריים
            </Button>
          </PrimeRateDialog>
        </Alert>
      )}
      {outcome?.status === 'invalid' && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangleIcon />
          <div>
            <p className="font-medium">לא ניתן לחשב את ההצעה עם הנתונים הנוכחיים:</p>
            <ul className="mt-1 list-disc ps-5">
              {outcome.issues.map((i) => (
                <li key={i.field + i.message}>{i.message}</li>
              ))}
            </ul>
          </div>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {calculation && (
            <>
              <LoanSummary calculation={calculation} />
              <Card>
                <CardHeader>
                  <CardTitle>פירוט התשלום החודשי</CardTitle>
                  <CardDescription>חלוקת התשלום לקרן, ריבית ובלון</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <PaymentBreakdown calculation={calculation} />
                  <PaymentChart calculation={calculation} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>יתרת קרן לאורך זמן</CardTitle>
                  <CardDescription>היתרה לאחר כל תשלום חודשי</CardDescription>
                </CardHeader>
                <CardContent>
                  <BalanceChart series={[{ id: loan.id, name: 'יתרת קרן', calculation }]} horizonMonth={month < n ? month : undefined} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>סימולציית פירעון מוקדם</CardTitle>
                  <CardDescription>מה יקרה אם תסלקו את ההלוואה בחודש מסוים?</CardDescription>
                </CardHeader>
                <CardContent>
                  <EarlyRepaymentSimulator calculation={calculation} month={month} onMonthChange={setEarlyMonth} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>לוח סילוקין</CardTitle>
                </CardHeader>
                <CardContent>
                  <AmortizationTable calculation={calculation} highlightMonth={month < n ? month : undefined} />
                </CardContent>
              </Card>
            </>
          )}
        </div>
        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle>פרמטרי ההלוואה</CardTitle>
            </CardHeader>
            <CardContent>
              <LoanParameters loan={loan} calculation={calculation} primeRate={primeRate} />
            </CardContent>
          </Card>
          {loan.notes && (
            <Card>
              <CardHeader>
                <CardTitle>הערות</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">{loan.notes}</p>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      <ConfirmDeleteDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        loanName={loan.name}
        pending={pending}
        onConfirm={async () => {
          const ok = await remove(loan)
          if (ok) {
            setConfirmOpen(false)
            navigate('/dashboard', { replace: true })
          }
        }}
      />
    </>
  )
}
