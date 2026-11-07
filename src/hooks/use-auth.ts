import { useContext } from 'react'
import { AuthContext } from '@/contexts/auth'
import type { AuthContextValue } from '@/types/auth'

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
