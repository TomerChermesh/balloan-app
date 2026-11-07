import type { Loan } from '@/types/loan'
import type { UserSettings } from '@/types/settings'

export interface UserDataContextValue {
  uid: string
  /** null while the first snapshot is loading. */
  loans: Loan[] | null
  loansError: Error | null
  /** undefined while loading, null when the user has not configured settings. */
  settings: UserSettings | null | undefined
  settingsError: Error | null
  /** The user's prime rate assumption, falling back to DEFAULT_PRIME_RATE; null only while settings load. */
  primeRate: number | null
  /** True when primeRate is the built-in default rather than a value the user saved. */
  isDefaultPrime: boolean
  retry: () => void
}
