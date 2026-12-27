import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'
import { AUTH_EMULATOR_URL, AUTH_PROXY_HOSTS, FIRESTORE_EMULATOR_HOST, FIRESTORE_EMULATOR_PORT, REQUIRED_FIREBASE_CONFIG_FIELDS } from '@/constants/firebase'

const firebaseConfig: FirebaseOptions = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:
    typeof window !== 'undefined' && AUTH_PROXY_HOSTS.includes(window.location.host) ? window.location.host : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const missingFirebaseConfig = REQUIRED_FIREBASE_CONFIG_FIELDS.filter((field) => !firebaseConfig[field])

export const isFirebaseConfigured = missingFirebaseConfig.length === 0

let app: FirebaseApp | undefined
let auth: Auth | undefined
let db: Firestore | undefined

const init = (): void => {
  if (app) return
  if (!isFirebaseConfigured) {
    throw new Error(`Missing Firebase config: ${missingFirebaseConfig.join(', ')}. Copy .env.example to .env.local and fill in your Firebase web app config.`)
  }
  const reused = getApps().length > 0
  app = reused ? getApp() : initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)

  // A reused app (after hot reload) is already connected; connecting twice throws.
  if (!reused && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
    connectAuthEmulator(auth, AUTH_EMULATOR_URL, { disableWarnings: true })
    connectFirestoreEmulator(db, FIRESTORE_EMULATOR_HOST, FIRESTORE_EMULATOR_PORT)
  }
}

export const getFirebaseAuth = (): Auth => {
  init()
  return auth!
}

export const getDb = (): Firestore => {
  init()
  return db!
}
