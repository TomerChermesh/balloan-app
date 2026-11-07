import { useContext } from 'react'
import { UserDataContext } from '@/contexts/user-data'
import type { UserDataContextValue } from '@/types/user-data'

export const useUserData = (): UserDataContextValue => {
  const ctx = useContext(UserDataContext)
  if (!ctx) throw new Error('useUserData must be used within UserDataProvider')
  return ctx
}
