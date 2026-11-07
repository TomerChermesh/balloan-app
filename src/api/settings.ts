import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { getDb } from '@/api/firebase'
import type { UserSettings } from '@/types/settings'
import { toDate, toNumberOrNull } from '@/utils/firestore'

const settingsDoc = (uid: string) => doc(getDb(), 'users', uid, 'settings', 'main')

/** Emits null when the user has not saved settings yet (the app then uses its default prime rate). */
export const subscribeToSettings = (
  uid: string,
  onNext: (settings: UserSettings | null) => void,
  onError: (error: Error) => void,
): (() => void) =>
  onSnapshot(
    settingsDoc(uid),
    (snap) => {
      if (!snap.exists()) return onNext(null)
      const d = snap.data({ serverTimestamps: 'estimate' })
      const primeRate = toNumberOrNull(d.primeRate)
      if (primeRate === null) return onNext(null)
      onNext({ primeRate, currency: 'ILS', updatedAt: toDate(d.updatedAt) })
    },
    onError,
  )

export const savePrimeRate = async (uid: string, primeRate: number): Promise<void> => {
  await setDoc(settingsDoc(uid), { primeRate, currency: 'ILS', updatedAt: serverTimestamp() })
}
