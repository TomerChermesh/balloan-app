import type * as React from 'react'
import { Direction } from 'radix-ui'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { TooltipProvider } from '@/components/ui/misc'
import { useAuth } from '@/hooks/use-auth'
import { ConfigErrorPage } from '@/pages/ConfigErrorPage'
import { AuthProvider } from '@/providers/AuthProvider'
import { router } from './router'

const Routes: React.FC = () => {
  const { status } = useAuth()
  if (status === 'unconfigured') return <ConfigErrorPage />
  return <RouterProvider router={router} />
}

export const App: React.FC = () => {
  return (
    <Direction.Provider dir="rtl">
      <TooltipProvider delayDuration={200}>
        <AuthProvider>
          <Routes />
        </AuthProvider>
        <Toaster dir="rtl" position="top-center" richColors closeButton toastOptions={{ style: { fontFamily: 'Heebo, sans-serif' } }} />
      </TooltipProvider>
    </Direction.Provider>
  )
}
