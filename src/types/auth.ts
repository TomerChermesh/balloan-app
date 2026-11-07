import type { User } from 'firebase/auth'

export type AuthUser = Pick<User, 'uid' | 'displayName' | 'email' | 'photoURL'>

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'unconfigured'

export interface AuthContextValue {
  status: AuthStatus
  user: AuthUser | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}
