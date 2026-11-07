import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircleIcon, CalculatorIcon, Loader2Icon, SettingsIcon } from 'lucide-react'
import type * as React from 'react'
import { useMemo, useRef } from 'react'
import { type Control, Controller, type FieldPath, useForm, useWatch } from 'react-hook-form'
import { BalanceChart } from '@/components/charts/BalanceChart'
import { PrimeRateDialog } from '@/components/layout/PrimeRateDialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/misc'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PENALTY_TYPE_LABELS } from '@/constants/labels'
import { LOAN_LIMITS, MAX_NOTES_LENGTH, PREPAYMENT_PENALTY_TYPES } from '@/constants/loan'
import { useUserData } from '@/hooks/use-user-data'
import { calculateLoanInput, roundRate } from '@/lib/loan-calculations'
import { createLoanFormSchema } from '@/schemas/loan-form'
import type { LoanFormValues } from '@/types/form'
import type { LoanInput, PrepaymentPenaltyType } from '@/types/loan'
import { formatMonths, formatPercent } from '@/utils/format'
import { formValuesToLoanInput } from '@/utils/loan-form'
import { BalloonInput } from './BalloonInput'
import { CurrencyInput } from './CurrencyInput'
import { InterestTypeSelector } from './InterestTypeSelector'
import { LoanSummary } from './LoanSummary'
import { NumericInput } from './NumericInput'
import { PercentageInput } from './PercentageInput'
import { RepaymentMethodSelector } from './RepaymentMethodSelector'

interface FieldProps {
  id: string
  label: string
  error?: string
  hint?: React.ReactNode
  optional?: boolean
  children: React.ReactNode
}

const Field: React.FC<FieldProps> = ({
  id,
  label,
  error,
  hint,
  optional,
  children,
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {optional && <span className="text-xs font-normal text-muted-foreground">(אופציונלי)</span>}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-1 text-xs text-destructive" role="alert">
          <AlertCircleIcon className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

interface SectionProps {
  title: string
  description?: string
  children: React.ReactNode
}

const Section: React.FC<SectionProps> = ({ title, description, children }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-5">{children}</CardContent>
    </Card>
  )
}

const aria = (id: string, error: string | undefined) => ({
  id,
  'aria-invalid': Boolean(error),
  'aria-describedby': error ? `${id}-error` : `${id}-hint`,
})

interface NumberFieldProps {
  control: Control<LoanFormValues, unknown, LoanInput>
  name: FieldPath<LoanFormValues>
  render: (props: { value: number | null; onChange: (v: number | null) => void; onBlur: () => void; error?: string }) => React.ReactNode
}

const NumberField: React.FC<NumberFieldProps> = ({
  control,
  name,
  render,
}) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <>{render({ value: field.value as number | null, onChange: field.onChange, onBlur: field.onBlur, error: fieldState.error?.message })}</>
      )}
    />
  )
}

export interface LoanFormProps {
  defaultValues: LoanFormValues
  onSubmit: (input: LoanInput) => Promise<void>
  submitLabel: string
  onCancel: () => void
}

export const LoanForm: React.FC<LoanFormProps> = ({
  defaultValues,
  onSubmit,
  submitLabel,
  onCancel,
}) => {
  const { primeRate } = useUserData()
  const schema = useMemo(() => createLoanFormSchema(primeRate), [primeRate])
  const submitting = useRef(false)

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoanFormValues, unknown, LoanInput>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onTouched',
  })

  const values = useWatch({ control }) as LoanFormValues
  const isPrime = values.annualInterestType === 'prime'
  const preview = useMemo(() => {
    if (values.principal === null || values.durationMonths === null) return null
    if (!isPrime && values.fixedAnnualRate === null) return null
    if (isPrime && values.primeSpread === null && primeRate !== null) return null
    return calculateLoanInput(formValuesToLoanInput(values), primeRate)
  }, [values, isPrime, primeRate])

  const onValid = async (input: LoanInput) => {
    if (submitting.current) return
    submitting.current = true
    try {
      await onSubmit(input)
    } finally {
      submitting.current = false
    }
  }

  const effectiveRate = isPrime && primeRate !== null && values.primeSpread !== null ? roundRate(primeRate + values.primeSpread) : null

  return (
    <form onSubmit={(e) => void handleSubmit(onValid)(e)} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="space-y-5">
        <Section title="פרטי ההצעה">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="name" label="שם ההצעה" error={errors.name?.message} hint="למשל: הלוואה לרכב — הצעה א׳">
              <Input {...register('name')} {...aria('name', errors.name?.message)} maxLength={80} autoComplete="off" />
            </Field>
            <Field id="lender" label="הגוף המלווה" error={errors.lender?.message} hint="בנק, חברת אשראי או גוף אחר">
              <Input {...register('lender')} {...aria('lender', errors.lender?.message)} maxLength={80} autoComplete="off" />
            </Field>
          </div>
        </Section>

        <Section title="סכום ותקופה">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              control={control}
              name="principal"
              render={({ value, onChange, onBlur, error }) => (
                <Field id="principal" label="סכום ההלוואה" error={error}>
                  <CurrencyInput {...aria('principal', error)} value={value} onChange={onChange} onBlur={onBlur} />
                </Field>
              )}
            />
            <NumberField
              control={control}
              name="durationMonths"
              render={({ value, onChange, onBlur, error }) => (
                <Field id="durationMonths" label="תקופה" error={error} hint={value ? formatMonths(value) : `עד ${LOAN_LIMITS.maxDurationMonths} חודשים`}>
                  <NumericInput {...aria('durationMonths', error)} value={value} onChange={onChange} onBlur={onBlur} maxDecimals={0} suffix="חודשים" placeholder="36" />
                </Field>
              )}
            />
          </div>
        </Section>

        <Section title="ריבית" description="שיעורי הריבית מוזנים כאחוזים שנתיים נומינליים, ללא הצמדה למדד.">
          <Controller
            control={control}
            name="annualInterestType"
            render={({ field }) => <InterestTypeSelector value={field.value} onChange={field.onChange} />}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              control={control}
              name="fixedAnnualRate"
              render={({ value, onChange, onBlur, error }) => (
                <Field id="fixedAnnualRate" label="ריבית שנתית קבועה" error={isPrime ? undefined : error} hint={isPrime ? 'לא רלוונטי בהלוואה צמודת פריים' : undefined}>
                  <PercentageInput {...aria('fixedAnnualRate', isPrime ? undefined : error)} value={value} onChange={onChange} onBlur={onBlur} disabled={isPrime} />
                </Field>
              )}
            />
            <NumberField
              control={control}
              name="primeSpread"
              render={({ value, onChange, onBlur, error }) => (
                <Field
                  id="primeSpread"
                  label="מרווח מהפריים"
                  error={isPrime ? error : undefined}
                  hint={isPrime ? 'יכול להיות חיובי, אפס או שלילי' : 'לא רלוונטי בריבית קבועה'}
                >
                  <PercentageInput signed {...aria('primeSpread', isPrime ? error : undefined)} value={value} onChange={onChange} onBlur={onBlur} disabled={!isPrime} />
                </Field>
              )}
            />
          </div>
          {isPrime && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed bg-muted/40 p-3 text-sm">
              {primeRate === null ? (
                <span className="text-muted-foreground">כדי לחשב הלוואה צמודת פריים, יש להגדיר ריבית פריים לסימולציה.</span>
              ) : (
                <span>
                  <span className="text-muted-foreground">ריבית אפקטיבית נוכחית: </span>
                  <span className="ltr-nums font-medium tabular-nums">
                    {formatPercent(primeRate)} {values.primeSpread !== null && values.primeSpread < 0 ? '−' : '+'} {formatPercent(Math.abs(values.primeSpread ?? 0))} ={' '}
                  </span>
                  <strong className={effectiveRate !== null && effectiveRate < 0 ? 'text-destructive' : 'text-navy'}>
                    {effectiveRate === null ? '—' : formatPercent(effectiveRate)}
                  </strong>
                  <span className="block text-xs text-muted-foreground">בהנחה שהפריים ({formatPercent(primeRate)}) קבוע לאורך כל התקופה — הנחת סימולציה בלבד.</span>
                </span>
              )}
              <PrimeRateDialog>
                <Button type="button" variant="outline" size="sm">
                  <SettingsIcon />
                  {primeRate === null ? 'הגדרת ריבית פריים' : 'שינוי הנחת הפריים'}
                </Button>
              </PrimeRateDialog>
            </div>
          )}
        </Section>

        <Section title="שיטת החזר">
          <Controller
            control={control}
            name="repaymentMethod"
            render={({ field }) => <RepaymentMethodSelector value={field.value} onChange={field.onChange} />}
          />
          <NumberField
            control={control}
            name="balloonAmount"
            render={({ value, onChange, onBlur, error }) => {
              const method = values.repaymentMethod
              const hint =
                method === 'partial_balloon'
                  ? 'הסכום שיפרע בתשלום אחד בסוף התקופה, בנוסף לתשלום החודשי האחרון. חייב להיות קטן מסכום ההלוואה.'
                  : method === 'full_balloon'
                    ? 'בבלון מלא כל הקרן נפרעת בסוף התקופה.'
                    : 'אין תשלום בלון בשיטת החזר זו.'
              return (
                <Field id="balloonAmount" label="סכום הבלון" error={method === 'partial_balloon' ? error : undefined} hint={hint}>
                  <BalloonInput
                    {...aria('balloonAmount', method === 'partial_balloon' ? error : undefined)}
                    method={method}
                    principal={values.principal}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                </Field>
              )
            }}
          />
        </Section>

        <Section title="עמלות ופירעון מוקדם">
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField
              control={control}
              name="upfrontFees"
              render={({ value, onChange, onBlur, error }) => (
                <Field id="upfrontFees" label="עמלות פתיחה" optional error={error} hint="עמלת פתיחת תיק וכד׳">
                  <CurrencyInput {...aria('upfrontFees', error)} value={value} onChange={onChange} onBlur={onBlur} />
                </Field>
              )}
            />
            <Controller
              control={control}
              name="prepaymentPenaltyType"
              render={({ field }) => (
                <Field id="prepaymentPenaltyType" label="עמלת פירעון מוקדם">
                  <Select
                    value={field.value}
                    onValueChange={(v) => {
                      field.onChange(v as PrepaymentPenaltyType)
                      if (v === 'none') setValue('prepaymentPenaltyValue', null, { shouldValidate: false })
                    }}
                    dir="rtl"
                  >
                    <SelectTrigger id="prepaymentPenaltyType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PREPAYMENT_PENALTY_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {PENALTY_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
            <NumberField
              control={control}
              name="prepaymentPenaltyValue"
              render={({ value, onChange, onBlur, error }) => {
                const type = values.prepaymentPenaltyType
                const props = { ...aria('prepaymentPenaltyValue', type === 'none' ? undefined : error), value: type === 'none' ? null : value, onChange, onBlur }
                return (
                  <Field
                    id="prepaymentPenaltyValue"
                    label="גובה העמלה"
                    error={type === 'none' ? undefined : error}
                    hint={type === 'percentage' ? 'אחוז מיתרת הקרן בעת הפירעון' : type === 'fixed' ? 'סכום קבוע בשקלים' : 'לא רלוונטי'}
                  >
                    {type === 'fixed' ? <CurrencyInput {...props} /> : <PercentageInput {...props} disabled={type === 'none'} />}
                  </Field>
                )
              }}
            />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            מודל העמלה כאן מפושט. עמלות פירעון מוקדם בפועל (למשל עמלת היוון) נקבעות לפי תנאי ההסכם ועשויות להיות שונות.
          </p>
        </Section>

        <Section title="הערות">
          <Field id="notes" label="הערות" optional error={errors.notes?.message}>
            <Textarea {...register('notes')} {...aria('notes', errors.notes?.message)} rows={3} maxLength={MAX_NOTES_LENGTH} placeholder="תנאים מיוחדים, איש קשר, תוקף ההצעה…" />
          </Field>
        </Section>

        <div className="sticky bottom-0 z-10 -mx-4 flex flex-col-reverse gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:flex-row sm:justify-end sm:border-0 sm:bg-transparent sm:p-0">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            ביטול
          </Button>
          <Button type="submit" disabled={isSubmitting} size="lg">
            {isSubmitting && <Loader2Icon className="animate-spin" />}
            {submitLabel}
          </Button>
        </div>
      </div>

      <aside className="lg:sticky lg:top-20" aria-label="תצוגה מקדימה של החישוב" aria-live="polite">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalculatorIcon className="size-4 text-primary" aria-hidden />
              חישוב חי
            </CardTitle>
            <CardDescription>מתעדכן תוך כדי הקלדה</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {preview === null && <p className="rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground">מלאו סכום, ריבית ותקופה כדי לראות את החישוב.</p>}
            {preview?.status === 'missing-prime' && (
              <Alert variant="warning">
                <AlertCircleIcon />
                <span>יש להגדיר ריבית פריים לסימולציה כדי לחשב הלוואה צמודת פריים.</span>
              </Alert>
            )}
            {preview?.status === 'invalid' && (
              <Alert variant="destructive">
                <AlertCircleIcon />
                <ul className="space-y-1">
                  {preview.issues.map((i) => (
                    <li key={`${i.field}-${i.message}`}>{i.message}</li>
                  ))}
                </ul>
              </Alert>
            )}
            {preview?.status === 'ok' && (
              <>
                <LoanSummary calculation={preview.calculation} columns={2} />
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">יתרת קרן לאורך התקופה</p>
                  <BalanceChart series={[{ id: 'preview', name: 'יתרת קרן', calculation: preview.calculation }]} height={150} compact />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </aside>
    </form>
  )
}
