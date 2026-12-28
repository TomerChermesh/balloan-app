import { FirebaseError } from 'firebase/app'
import { GoogleAuthProvider, deleteUser, reauthenticateWithPopup } from 'firebase/auth'
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore'
import { getDb, getFirebaseAuth } from '@/api/firebase'

/** Thrown when Google needs a fresh sign-in before the account can be removed and no popup can open (home-screen app). */
export class RecentSignInRequiredError extends Error {}

const isStandaloneApp = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

/**
 * Deletes everything Balloan keeps about the signed-in user: every loan offer, the settings,
 * the profile, and finally the sign-in account itself.
 */
export const deleteAccount = async (): Promise<void> => {
  const auth = getFirebaseAuth()
  const user = auth.currentUser
  if (!user) throw new Error('Not signed in')

  const db = getDb()
  // The profile goes first: if the database refuses, nothing else has been deleted yet
  await deleteDoc(doc(db, 'users', user.uid))
  const loans = await getDocs(collection(db, 'users', user.uid, 'loans'))
  await Promise.all(loans.docs.map((d) => deleteDoc(d.ref)))
  await deleteDoc(doc(db, 'users', user.uid, 'settings', 'main'))

  try {
    await deleteUser(user)
  } catch (error) {
    if (!(error instanceof FirebaseError) || error.code !== 'auth/requires-recent-login') throw error
    if (isStandaloneApp()) throw new RecentSignInRequiredError()
    await reauthenticateWithPopup(user, new GoogleAuthProvider())
    await deleteUser(user)
  }
}
