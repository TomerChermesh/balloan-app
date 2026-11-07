import { AlertTriangleIcon, GitCompareArrowsIcon, InfoIcon, PlusIcon } from 'lucide-react'
import type * as React from 'react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BalanceChart } from '@/components/charts/BalanceChart'
import { InterestChart, OutflowChart } from '@/components/comparison/ComparisonCharts'
import { LoanComparisonTable } from '@/components/comparison/LoanComparisonTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { NumericInput } from '@/components/loans/NumericInput'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/misc'
import { Slider } from '@/components/ui/slider'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states'
import { CHART_COLORS } from '@/constants/chart'
import { MAX_COMPARE, MIN_COMPARE } from '@/constants/comparison'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useLoanCalculations } from '@/hooks/use-loan-calculations'
import { useUserData } from '@/hooks/use-user-data'
import { compareLoans } from '@/lib/loan-calculations'
import type { ChartSeries } from '@/types/chart'
import { cn } from '@/utils/cn'
import { getErrorMessage } from '@/utils/error'
import { formatCurrency, formatMonths } from '@/utils/format'


export const ComparePage: React.FC = () => {
  useDocumentTitle('השוואת הצעות')
  const { loans, loansError, retry, primeRate } = useUserData()
  const items = useLoanCalculations(loans, primeRate)
  const [searchParams, setSearchParams] = useSearchParams()
  const [horizon, setHorizon] = useState<number | null>(null)

  const requestedIds = useMemo(() => (searchParams.get('ids') ?? '').split(',').filter(Boolean), [searchParams])
  const selected = useMemo(
    () =>
      requestedIds
        .flatMap((id) => {
          const item = items.find((i) => i.loan.id === id)
          return item?.outcome.status === 'ok' ? [{ loan: item.loan, calculation: item.outcome.calculation }] : []
        })
        .slice(0, MAX_COMPARE),
    [requestedIds, items],
  )
  const selectedIds = new Set(selected.map((s) => s.loan.id))

  const series = useMemo<ChartSeries[]>(() => selected.map(({ loan, calculation }) => ({ id: loan.id, name: loan.name, calculation })), [selected])
  const maxDuration = Math.max(1, ...series.map((s) => s.calculation.schedule.length))
  const minDuration = Math.min(...series.map((s) => s.calculation.schedule.length))
  const horizonMonth = Math.min(Math.max(1, horizon ?? Math.min(12, minDuration || 12)), maxDuration)
  const result = useMemo(
    () => (series.length >= MIN_COMPARE ? compareLoans(series.map((s) => ({ id: s.id, calculation: s.calculation })), horizonMonth) : null),
    [series, horizonMonth],
  )

  const toggle = (id: string) => {
    const current = selected.map((s) => s.loan.id)
    const next = current.includes(id) ? current.filter((x) => x !== id) : current.length < MAX_COMPARE ? [...current, id] : current
    setSearchParams(next.length ? { ids: next.join(',') } : {}, { replace: true })
  }

  if (loansError) return <ErrorState message={getErrorMessage(loansError)} onRetry={retry} />
  if (loans === null) return <LoadingState variant="skeleton" />

  if (loans.length < MIN_COMPARE) {
    return (
      <>
        <PageHeader title="השוואת הצעות" />
        <EmptyState
          icon={GitCompareArrowsIcon}
          title="צריך לפחות שתי הצעות כדי להשוות"
          description={loans.length === 0 ? 'עדיין לא שמרתם הצעות. הוסיפו שתי הצעות או יותר כדי להשוות ביניהן.' : 'שמרתם הצעה אחת. הוסיפו הצעה נוספת כדי להשוות.'}
          action={
            <Button asChild>
              <Link to="/loans/new">
                <PlusIcon />
                הוספת הצעה
              </Link>
            </Button>
          }
        />
      </>
    )
  }

  return (
    <>
      <PageHeader title="השוואת הצעות" description={`בחרו ${MIN_COMPARE}–${MAX_COMPARE} הצעות להשוואה זו לצד זו.`} />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>הצעות להשוואה</CardTitle>
          <CardDescription aria-live="polite">
            נבחרו {selected.length} מתוך {MAX_COMPARE} לכל היותר
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(({ loan, outcome }) => {
              const isSelected = selectedIds.has(loan.id)
              const colorIndex = selected.findIndex((s) => s.loan.id === loan.id)
              const unavailable = outcome.status !== 'ok'
              const disabled = unavailable || (!isSelected && selected.length >= MAX_COMPARE)
              const id = `cmp-${loan.id}`
              return (
                <li key={loan.id}>
                  <label
                    htmlFor={id}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/40',
                      isSelected && 'border-primary/50 bg-accent/40',
                      disabled && !isSelected && 'cursor-not-allowed opacity-60',
                    )}
                  >
                    <Checkbox id={id} checked={isSelected} disabled={disabled && !isSelected} onCheckedChange={() => toggle(loan.id)} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        {colorIndex >= 0 && <span className="size-2 shrink-0 rounded-full" style={{ background: CHART_COLORS[colorIndex] }} aria-hidden />}
                        <span className="truncate text-sm font-medium">{loan.name}</span>
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {unavailable
                          ? outcome.status === 'missing-prime'
                            ? 'נדרשת הגדרת ריבית פריים'
                            : 'נתונים לא תקינים'
                          : `${loan.lender} · ${formatCurrency(loan.principal)} · ${formatMonths(loan.durationMonths).split(' (')[0]}`}
                      </span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>

      {!result ? (
        <EmptyState icon={GitCompareArrowsIcon} title="בחרו לפחות שתי הצעות" description="סמנו הצעות ברשימה למעלה כדי לראות השוואה מפורטת וגרפים." />
      ) : (
        <div className="space-y-6">
          {(result.principalMismatch || result.durationMismatch) && (
            <Alert variant="warning">
              <AlertTriangleIcon />
              <div>
                <p className="font-medium">
                  {result.principalMismatch && result.durationMismatch
                    ? 'להצעות יש סכומים ותקופות שונים.'
                    : result.principalMismatch
                      ? 'להצעות יש סכומי הלוואה שונים.'
                      : 'להצעות יש תקופות שונות.'}
                </p>
                <p className="mt-0.5">
                  סך הריבית ועלות המימון אינם ניתנים להשוואה ישירה: הלוואה גדולה או ארוכה יותר תצבור יותר ריבית גם אם היא זולה יותר בפועל. כדאי להשוות גם את
                  הריבית האפקטיבית ואת התשלום החודשי.
                </p>
              </div>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>אופק השוואה</CardTitle>
              <CardDescription>בחרו חודש כדי לראות את יתרת הקרן ואת סכום הסילוק המוקדם של כל הצעה באותה נקודת זמן.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid items-end gap-4 sm:grid-cols-[1fr_140px]">
                <div className="space-y-3">
                  <Label id="horizon-label" className="sr-only">
                    חודש אופק ההשוואה
                  </Label>
                  <Slider value={[horizonMonth]} min={1} max={maxDuration} step={1} onValueChange={([v]) => setHorizon(v)} aria-labelledby="horizon-label" aria-label="חודש אופק ההשוואה" dir="rtl" />
                  <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                    <span>חודש 1</span>
                    <span>חודש {maxDuration}</span>
                  </div>
                </div>
                <NumericInput aria-label="חודש אופק ההשוואה" value={horizonMonth} maxDecimals={0} prefix="חודש" onChange={(v) => v !== null && setHorizon(Math.min(Math.max(1, Math.round(v)), maxDuration))} />
              </div>
            </CardContent>
          </Card>

          <LoanComparisonTable loans={selected.map((s) => s.loan)} result={result} horizonMonth={horizonMonth} />

          <Alert>
            <InfoIcon />
            <span>
              ערכים מודגשים (<span className="font-semibold text-accent-foreground">↓</span>) הם הנמוכים ביותר במדד המסוים בלבד. אין כאן המלצה על ״ההצעה הטובה
              ביותר״ — תשלום חודשי נמוך עשוי לבוא על חשבון בלון גדול או עלות כוללת גבוהה יותר. שקלו את התזרים, הסיכון והתנאים המלאים.
            </span>
          </Alert>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>יתרת קרן לאורך זמן</CardTitle>
                <CardDescription>הקו מסתיים בחודש שבו כל הצעה נפרעת</CardDescription>
              </CardHeader>
              <CardContent>
                <BalanceChart series={series} horizonMonth={horizonMonth} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>ריבית מצטברת</CardTitle>
                <CardDescription>סך הריבית ששולמה עד כל חודש</CardDescription>
              </CardHeader>
              <CardContent>
                <InterestChart series={series} horizonMonth={horizonMonth} />
              </CardContent>
            </Card>
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>תזרים יוצא חודשי</CardTitle>
                <CardDescription>כמה תשלמו בכל חודש בכל הצעה</CardDescription>
              </CardHeader>
              <CardContent>
                <OutflowChart series={series} horizonMonth={horizonMonth} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
