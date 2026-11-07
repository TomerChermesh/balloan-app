import type * as React from 'react'
import { useRouteError } from 'react-router-dom'
import { ErrorState } from '@/components/ui/states'
import { Button } from '@/components/ui/button'

export const RouteErrorPage: React.FC = () => {
  const error = useRouteError()
  if (import.meta.env.DEV) console.error(error)
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl items-center px-4">
      <ErrorState
        className="w-full"
        message={import.meta.env.DEV && error instanceof Error ? `${error.message}\n${error.stack?.slice(0, 600) ?? ''}` : 'אירעה שגיאה בלתי צפויה בטעינת העמוד.'}
        onRetry={() => window.location.reload()}
        action={
          <Button variant="ghost" onClick={() => window.location.assign('/dashboard')}>
            ללוח הבקרה
          </Button>
        }
      />
    </main>
  )
}
