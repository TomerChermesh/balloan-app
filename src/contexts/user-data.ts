import { createContext } from 'react'
import type { UserDataContextValue } from '@/types/user-data'

export const UserDataContext = createContext<UserDataContextValue | null>(null)
