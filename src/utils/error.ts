import { FirebaseError } from 'firebase/app'
import type { AppErrorKind } from '@/types/error'

export class NotFoundError extends Error {
  constructor(message = 'not-found') {
    super(message)
    this.name = 'NotFoundError'
  }
}

export const getErrorKind = (error: unknown): AppErrorKind => {
  if (error instanceof NotFoundError) return 'not-found'
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'permission-denied':
        return 'permission-denied'
      case 'not-found':
        return 'not-found'
      case 'unavailable':
      case 'deadline-exceeded':
      case 'auth/network-request-failed':
        return 'network'
      case 'unauthenticated':
      case 'auth/user-token-expired':
        return 'unauthenticated'
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
      case 'auth/user-cancelled':
        return 'cancelled'
    }
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'network'
  return 'unknown'
}

export const getErrorMessage = (error: unknown): string => {
  switch (getErrorKind(error)) {
    case 'permission-denied':
      return 'אין לך הרשאה לגשת למידע הזה.'
    case 'not-found':
      return 'הפריט המבוקש לא נמצא. ייתכן שנמחק.'
    case 'network':
      return 'נראה שיש בעיית חיבור לרשת. בדקו את החיבור ונסו שוב.'
    case 'unauthenticated':
      return 'פג תוקף ההתחברות. יש להתחבר מחדש.'
    case 'cancelled':
      return 'ההתחברות בוטלה.'
    case 'unknown':
      return 'אירעה שגיאה לא צפויה. נסו שוב.'
  }
}
