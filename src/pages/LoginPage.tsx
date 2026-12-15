import { Loader2Icon } from 'lucide-react'
import type * as React from 'react'
import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { BalloanLogo } from '@/components/layout/BalloanLogo'
import { Button } from '@/components/ui/button'
import { LoadingState } from '@/components/ui/states'
import { LOGIN_FEATURES } from '@/constants/login'
import { useAuth } from '@/hooks/use-auth'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { getErrorKind, getErrorMessage } from '@/utils/error'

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

export const LoginPage: React.FC = () => {
  useDocumentTitle('התחברות')
  const { status, signIn } = useAuth()
  const location = useLocation()
  const [pending, setPending] = useState(false)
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

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-x-hidden px-4 py-8 sm:py-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(13,148,136,0.10),transparent)]" aria-hidden />
      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border bg-card px-5 py-7 shadow-[0_1px_2px_rgba(20,40,59,0.04),0_12px_40px_rgba(20,40,59,0.08)] sm:p-10">
          <div className="flex flex-col items-center text-center">
            <BalloanLogo size="lg" />
            <h1 className="mt-6 text-xl font-bold tracking-tight text-navy sm:text-2xl">
              כמה ההלוואה באמת
              <br className="sm:hidden" />
              <span className="hidden sm:inline"> </span>
              תעלה לכם?
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              <span className="block">
                שמרו הצעות הלוואה וחשבו את
                <br className="sm:hidden" />
                <span className="hidden sm:inline"> </span>
                העלות האמיתית שלהן.
              </span>
              <span className="block">והשוו ביניהן בצורה שקופה.</span>
            </p>
          </div>

          <ul className="mt-8 space-y-3">
            {LOGIN_FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>

          <Button onClick={handleSignIn} disabled={pending} variant="outline" size="lg" className="mt-8 w-full gap-3 border-input text-base">
            {pending ? <Loader2Icon className="animate-spin" /> : <GoogleIcon />}
            המשך עם Google
          </Button>
          <p className="mt-4 text-center text-xs text-muted-foreground">כלי סימולציה בלבד — אינו מהווה ייעוץ פיננסי.</p>
        </div>
      </div>
    </main>
  )
}
