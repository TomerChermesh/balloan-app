import type * as React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingState } from '@/components/ui/states'
import { useAuth } from '@/hooks/use-auth'
import { UserDataProvider } from '@/providers/UserDataProvider'

/** Gate for authenticated routes. User data listeners are keyed by uid so they reset on user change. */
export const ProtectedRoute: React.FC = () => {
  const { status, user } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <LoadingState label="מאמת התחברות…" className="min-h-dvh" />
  if (status !== 'authenticated' || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return (
    <UserDataProvider key={user.uid} uid={user.uid}>
      <Outlet />
    </UserDataProvider>
  )
}
