import { FirebaseError } from 'firebase/app'
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  getRedirectResult,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { getDb, getFirebaseAuth } from '@/api/firebase'
import type { AuthUser } from '@/types/auth'

export const subscribeToAuth = (callback: (user: User | null) => void): (() => void) => onAuthStateChanged(getFirebaseAuth(), callback)

/** True when running as an installed home-screen app, where a sign-in popup can't report back to the page. */
const isStandaloneApp = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export const signInWithGoogle = async (): Promise<void> => {
  const auth = getFirebaseAuth()
  await setPersistence(auth, browserLocalPersistence)
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  if (isStandaloneApp()) {
    await signInWithRedirect(auth, provider)
    return
  }
  try {
    await signInWithPopup(auth, provider)
  } catch (error) {
    if (error instanceof FirebaseError && error.code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, provider)
      return
    }
    throw error
  }
}

/** Surfaces errors from a redirect sign-in (home-screen app, or when the popup is blocked). */
export const completeRedirectSignIn = async (): Promise<void> => {
  await getRedirectResult(getFirebaseAuth())
}

export const signOut = (): Promise<void> => firebaseSignOut(getFirebaseAuth())

/** Creates users/{uid} on first sign-in and keeps the profile fields fresh afterwards. */
export const ensureUserDocument = async (user: AuthUser): Promise<void> => {
  const ref = doc(getDb(), 'users', user.uid)
  const profile = { displayName: user.displayName ?? '', email: user.email ?? '' }
  const snapshot = await getDoc(ref)
  if (!snapshot.exists()) {
    await setDoc(ref, { ...profile, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  } else {
    const data = snapshot.data()
    if (data.displayName !== profile.displayName || data.email !== profile.email) {
      await updateDoc(ref, { ...profile, updatedAt: serverTimestamp() })
    }
  }
}
