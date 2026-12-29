import { Loader2Icon } from 'lucide-react'
import type * as React from 'react'
import { useMemo, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { PaymentStrip } from '@/components/landing/PaymentStrip'
import { BalloanLogo } from '@/components/layout/BalloanLogo'
import { FeedbackLink } from '@/components/layout/FeedbackLink'
import { Button } from '@/components/ui/button'
import { LoadingState } from '@/components/ui/states'
import { MAX_COMPARE } from '@/constants/comparison'
import { LANDING_EARLY_REPAYMENT_MONTH, LANDING_SAMPLE_OFFERS } from '@/constants/landing'
import { REPAYMENT_METHOD_DESCRIPTIONS, REPAYMENT_METHOD_SHORT_LABELS } from '@/constants/labels'
import { REPAYMENT_METHODS } from '@/constants/loan'
import { useAuth } from '@/hooks/use-auth'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { calculateLoan, simulateEarlyRepayment } from '@/lib/loan-calculations'
import { cn } from '@/utils/cn'
import { getErrorKind, getErrorMessage } from '@/utils/error'
import { formatCurrency, formatPercent } from '@/utils/format'

const GoogleIcon: React.FC = () => {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z" />
    </svg>
  )
}

interface GoogleButtonProps {
  pending: boolean
  onClick: () => void
  size?: 'md' | 'lg'
  tone?: 'light' | 'dark'
  className?: string
}

const GoogleButton: React.FC<GoogleButtonProps> = ({ pending, onClick, size = 'lg', tone = 'dark', className }) => {
  return (
    <Button
      onClick={onClick}
      disabled={pending}
      aria-busy={pending}
      variant={tone === 'dark' ? 'navy' : 'outline'}
      className={cn(size === 'lg' ? 'h-13 gap-3 rounded-xl ps-2 pe-6 text-base' : 'h-10 gap-2 rounded-lg ps-1.5 pe-4', className)}
    >
      <span className={cn('flex items-center justify-center rounded-lg bg-white', size === 'lg' ? 'size-9' : 'size-7')}>
        {pending ? <Loader2Icon className="animate-spin text-navy" /> : <GoogleIcon />}
      </span>
      התחברות עם Google
    </Button>
  )
}

const useSample = () =>
  useMemo(() => {
    const [a, b] = LANDING_SAMPLE_OFFERS.map((offer) => ({ ...offer, calc: calculateLoan(offer.terms) }))
    const scaleMax = Math.max(a.calc.metrics.maxRegularPayment, b.calc.metrics.maxRegularPayment)
    const early = simulateEarlyRepayment(b.calc, LANDING_EARLY_REPAYMENT_MONTH)
    return { a, b, scaleMax, early }
  }, [])

type Sample = ReturnType<typeof useSample>

const describeTerms = (offer: Sample['a']) => {
  const { terms, metrics } = offer.calc
  const parts = [REPAYMENT_METHOD_SHORT_LABELS[terms.repaymentMethod], `${formatPercent(terms.annualRate)} קבועה`]
  if (metrics.balloonPayment > 0) parts.push(`בלון ${formatCurrency(metrics.balloonPayment)}`)
  return parts.join(' · ')
}

const SampleComparison: React.FC<{ sample: Sample }> = ({ sample }) => {
  const { a, b, scaleMax } = sample
  const monthlyGap = a.calc.metrics.initialRegularPayment - b.calc.metrics.initialRegularPayment
  const interestGap = b.calc.metrics.totalInterest - a.calc.metrics.totalInterest

  return (
    <figure className="rounded-2xl border bg-card p-5 shadow-[0_1px_2px_rgba(20,40,59,0.04),0_20px_50px_-20px_rgba(20,40,59,0.18)] sm:p-7">
      <figcaption className="text-sm text-muted-foreground">
        דוגמה: שתי הצעות על {formatCurrency(a.calc.terms.principal)} ל־{a.calc.terms.durationMonths} חודשים
      </figcaption>

      <div className="mt-5 space-y-6">
        {[a, b].map((offer) => (
          <div key={offer.key}>
            <div className="flex items-baseline justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold text-navy">{offer.label}</p>
                <p className="truncate text-xs text-muted-foreground">{describeTerms(offer)}</p>
              </div>
              <p className="shrink-0 text-end">
                <span className="block text-2xl font-bold tracking-tight text-navy tabular-nums">{formatCurrency(offer.calc.metrics.initialRegularPayment)}</span>
                <span className="text-xs text-muted-foreground">בחודש</span>
              </p>
            </div>
            <PaymentStrip schedule={offer.calc.schedule} scaleMax={scaleMax} className="mt-3" />
            <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
              <span>חודש 1</span>
              {offer.calc.metrics.balloonPayment > 0 ? (
                <span className="font-medium text-[#a35f0c]">חודש {offer.calc.terms.durationMonths}: {formatCurrency(offer.calc.metrics.finalMonthTotalPayment)}</span>
              ) : (
                <span>חודש {offer.calc.terms.durationMonths}</span>
              )}
            </div>
            <p className="mt-2 text-sm">
              סך הריבית: <span className="font-semibold tabular-nums">{formatCurrency(offer.calc.metrics.totalInterest)}</span>
            </p>
          </div>
        ))}
      </div>

      <p className="mt-6 rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed">
        הצעה ב׳ זולה ב־{formatCurrency(monthlyGap)} בחודש ובריבית נמוכה יותר. בסוף היא עולה {formatCurrency(interestGap)} יותר בריבית, ובחודש האחרון מחכה
        תשלום של {formatCurrency(b.calc.metrics.finalMonthTotalPayment)}.
      </p>
    </figure>
  )
}

export const LoginPage: React.FC = () => {
  useDocumentTitle('השוואת הצעות הלוואה')
  const { status, signIn } = useAuth()
  const location = useLocation()
  const [pending, setPending] = useState(false)
  const sample = useSample()
  const rawFrom = (location.state as { from?: string } | null)?.from
  const from = typeof rawFrom === 'string' && rawFrom.startsWith('/') && !rawFrom.startsWith('//') ? rawFrom : '/dashboard'

  if (status === 'loading') return <LoadingState className="min-h-dvh" />
  if (status === 'authenticated') return <Navigate to={from} replace />

  const handleSignIn = async () => {
    if (pending) return
    setPending(true)
    try {
      await signIn()
    } catch (error) {
      if (getErrorKind(error) !== 'cancelled') toast.error(getErrorMessage(error))
    } finally {
      setPending(false)
    }
  }

  const { b, early } = sample
  const bMetrics = b.calc.metrics

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:h-20 sm:px-8">
        <BalloanLogo />
        <GoogleButton pending={pending} onClick={handleSignIn} size="md" tone="light" className="hidden sm:inline-flex" />
      </header>

      <main>
        {/* Opening: the claim, the action, and the proof next to it. */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-6 pb-20 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-14 lg:pb-28">
          <div>
            <h1 className="max-w-xl text-[2.5rem] leading-[1.1] font-bold tracking-tight text-balance text-navy sm:text-6xl">
              תשלום חודשי נמוך לא אומר הלוואה זולה.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
              הכניסו את הצעות ההלוואה שקיבלתם, ו־Balloan יחשב לכל אחת את התשלום החודשי, את הבלון בסוף ואת מה שתשלמו בסך הכול. ככה רואים מה זול באמת, לפני
              שחותמים.
            </p>
            <div className="mt-9">
              <GoogleButton pending={pending} onClick={handleSignIn} />
              <p className="mt-4 text-sm text-muted-foreground">ההצעות נשמרות בחשבון שלכם, ורק אתם רואים אותן.</p>
            </div>
          </div>
          <SampleComparison sample={sample} />
        </section>

        {/* What you get for every offer, shown on offer B. */}
        <section className="bg-card py-20 lg:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-balance text-navy sm:text-4xl">כל מה שההצעה לא כותבת בשורה הראשונה</h2>
              <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
                בנקים וחברות אשראי מציגים בדרך כלל את התשלום החודשי. Balloan מחשב את השאר מתוך אותם פרטים: סכום, ריבית, תקופה, שיטת החזר ועמלות.
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{b.label} מהדוגמה</p>
              <dl className="mt-3 divide-y text-base">
                {[
                  ['תשלום חודשי ראשון', formatCurrency(bMetrics.initialRegularPayment)],
                  ['תשלום בחודש האחרון, כולל הבלון', formatCurrency(bMetrics.finalMonthTotalPayment)],
                  ['סך הריבית', formatCurrency(bMetrics.totalInterest)],
                  ['סך כל התשלומים', formatCurrency(bMetrics.totalScheduledPaymentsWithFees)],
                  ['לוח סילוקין', `${b.calc.schedule.length} שורות, חודש אחר חודש`],
                ].map(([term, value]) => (
                  <div key={term} className="flex items-baseline justify-between gap-6 py-4">
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="font-semibold text-navy tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Early repayment, at a larger scale. */}
        <section className="bg-navy py-20 text-white lg:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">רוצים לסגור את ההלוואה מוקדם?</h2>
            <p className="mt-5 max-w-xl leading-relaxed text-white/70">
              בחרו חודש, ותראו כמה צריך לשלם כדי לסגור, כמה עמלה תצא וכמה ריבית תחסכו. בדוגמה: {b.label}, סגירה אחרי {LANDING_EARLY_REPAYMENT_MONTH} חודשים, עם עמלה של {formatPercent(b.calc.terms.prepaymentPenalty.value)} מיתרת הקרן.
            </p>
            <dl className="mt-12 grid gap-10 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-white/60">סכום לסגירה</dt>
                <dd className="mt-2 text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">{formatCurrency(early.payoffAmount)}</dd>
              </div>
              <div>
                <dt className="text-sm text-white/60">מתוכו עמלה</dt>
                <dd className="mt-2 text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">{formatCurrency(early.penalty)}</dd>
              </div>
              <div>
                <dt className="text-sm text-white/60">חיסכון נטו, אחרי העמלה</dt>
                <dd className="mt-2 text-4xl font-bold tracking-tight text-[#5eead4] tabular-nums sm:text-5xl">{formatCurrency(early.netSavings)}</dd>
              </div>
            </dl>
            <p className="mt-10 max-w-2xl text-sm text-white/55">
              העמלה מחושבת לפי מודל מפושט. דוח סילוק רשמי מקבלים רק מהמלווה.
            </p>
          </div>
        </section>

        {/* Repayment methods, so the vocabulary on offers makes sense. */}
        <section className="py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance text-navy sm:text-4xl">שפיצר, בלון, קרן שווה</h2>
            <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
              Balloan מחשב את ארבע שיטות ההחזר הנפוצות. אם בהצעה כתוב אחד מהמונחים האלה, זה מה שהוא אומר:
            </p>
            <dl className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
              {REPAYMENT_METHODS.map((method) => (
                <div key={method}>
                  <dt className="text-xl font-semibold text-navy">{REPAYMENT_METHOD_SHORT_LABELS[method]}</dt>
                  <dd className="mt-2 max-w-md leading-relaxed text-muted-foreground">{REPAYMENT_METHOD_DESCRIPTIONS[method]}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Comparison, prime and privacy: the practical details. */}
        <section className="bg-card py-20 lg:py-28">
          <div className="mx-auto grid max-w-6xl gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-balance text-navy sm:text-4xl">עד {MAX_COMPARE} הצעות, זו לצד זו</h2>
              <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
                סמנו כמה הצעות ותקבלו טבלה אחת עם הריבית, התשלומים, הבלון ועלות המימון, ולידה גרפים של יתרת הקרן והריבית המצטברת. בחרו חודש, ותראו כמה תצטרכו
                לשלם כדי לסגור כל הצעה באותה נקודה.
              </p>
            </div>
            <div className="space-y-10">
              <div>
                <h3 className="text-lg font-semibold text-navy">הלוואה צמודת פריים?</h3>
                <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
                  אתם קובעים איזו ריבית פריים להניח, וכל ההצעות הצמודות מחושבות מחדש. החישוב מניח שהפריים לא משתנה לאורך ההלוואה.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-navy">מה קורה עם הנתונים</h3>
                <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
                  מתחברים עם חשבון Google. ההצעות נשמרות בחשבון שלכם, ורק אתם יכולים לקרוא אותן או לשנות אותן. <a href="/privacy.html" className="text-primary underline-offset-4 hover:underline">מדיניות הפרטיות</a>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing action. */}
        <section className="py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance text-navy sm:text-5xl">יש לכם הצעה ביד? בדקו כמה היא עולה באמת.</h2>
            <GoogleButton pending={pending} onClick={handleSignIn} className="mt-9" />
          </div>
        </section>
      </main>

      <footer className="border-t py-8 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Balloan הוא כלי סימולציה, לא ייעוץ פיננסי. החישובים מניחים ריבית נומינלית, ללא הצמדה למדד.</p>
          <p className="flex items-center gap-4 whitespace-nowrap">
            <a href="/privacy.html" className="underline-offset-4 hover:text-foreground hover:underline">
              פרטיות
            </a>
            <FeedbackLink />
            <span dir="ltr">
              © 2026 by{' '}
              <a href="https://tomerchermesh.com" target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-foreground hover:underline">
                Tomer Chermesh
              </a>
            </span>
          </p>
        </div>
      </footer>
    </div>
  )
}
