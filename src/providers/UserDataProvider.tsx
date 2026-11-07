import type * as React from 'react'
import { useEffect, useMemo, useState } from 'react'
import { subscribeToLoans } from '@/api/loans'
import { subscribeToSettings } from '@/api/settings'
import { DEFAULT_PRIME_RATE } from '@/constants/prime'
import { UserDataContext } from '@/contexts/user-data'
import type { Loan } from '@/types/loan'
import type { UserSettings } from '@/types/settings'
import type { UserDataContextValue } from '@/types/user-data'

export interface UserDataProviderProps {
  uid: string
  children: React.ReactNode
}

/**
 * Subscribes to the signed-in user's loans and settings. Mount with `key={uid}` so listeners are torn
 * down and state is reset whenever the user changes or signs out.
 */
export const UserDataProvider: React.FC<UserDataProviderProps> = ({ uid, children }) => {
  const [loans, setLoans] = useState<Loan[] | null>(null)
  const [loansError, setLoansError] = useState<Error | null>(null)
  const [settings, setSettings] = useState<UserSettings | null | undefined>(undefined)
  const [settingsError, setSettingsError] = useState<Error | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const unsubscribeLoans = subscribeToLoans(
      uid,
      (next) => {
        setLoans(next)
        setLoansError(null)
      },
      setLoansError,
    )
    const unsubscribeSettings = subscribeToSettings(
      uid,
      (next) => {
        setSettings(next)
        setSettingsError(null)
      },
      (error) => {
        setSettingsError(error)
        setSettings(null)
      },
    )
    return () => {
      unsubscribeLoans()
      unsubscribeSettings()
    }
  }, [uid, attempt])

  const value = useMemo<UserDataContextValue>(
    () => ({
      uid,
      loans,
      loansError,
      settings,
      settingsError,
      primeRate: settings === undefined ? null : (settings?.primeRate ?? DEFAULT_PRIME_RATE),
      isDefaultPrime: settings === null,
      retry: () => {
        setLoansError(null)
        setLoans(null)
        setAttempt((a) => a + 1)
      },
    }),
    [uid, loans, loansError, settings, settingsError],
  )

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}
