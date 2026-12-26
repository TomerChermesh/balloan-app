import type * as React from 'react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { completeRedirectSignIn, ensureUserDocument, signInWithGoogle, signOut, subscribeToAuth } from '@/api/auth'
import { isFirebaseConfigured } from '@/api/firebase'
import { AuthContext } from '@/contexts/auth'
import type { AuthContextValue, AuthStatus, AuthUser } from '@/types/auth'
import { getErrorKind, getErrorMessage } from '@/utils/error'

export interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>(isFirebaseConfigured ? 'loading' : 'unconfigured')

  useEffect(() => {
    if (!isFirebaseConfigured) return
    completeRedirectSignIn().catch((error: unknown) => {
      if (getErrorKind(error) !== 'cancelled') toast.error(getErrorMessage(error))
    })
    return subscribeToAuth((firebaseUser) => {
      if (!firebaseUser) {
        setUser(null)
        setStatus('unauthenticated')
        return
      }
      const next: AuthUser = {
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName,
        email: firebaseUser.email,
        photoURL: firebaseUser.photoURL,
      }
      setUser(next)
      setStatus('authenticated')
      ensureUserDocument(next).catch((error: unknown) => toast.error(getErrorMessage(error)))
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      signIn: signInWithGoogle,
      signOut: async () => {
        await signOut()
        toast.success('התנתקתם מהחשבון')
      },
    }),
    [status, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
