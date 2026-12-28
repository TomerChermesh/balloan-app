/** Firebase web config keys the app cannot start without. */
export const REQUIRED_FIREBASE_CONFIG_FIELDS = ['apiKey', 'authDomain', 'projectId', 'appId'] as const

export const AUTH_EMULATOR_URL = 'http://127.0.0.1:9099'

export const FIRESTORE_EMULATOR_HOST = '127.0.0.1'

export const FIRESTORE_EMULATOR_PORT = 8080

/**
 * Hosts that proxy Firebase's /__/auth pages (see vercel.json). On these, auth runs same-origin, which Safari needs for
 * redirect sign-in. Each host also needs https://<host>/__/auth/handler as an authorized redirect URI on the OAuth client.
 */
export const AUTH_PROXY_HOSTS: readonly string[] = ['balloan.tomerchermesh.com']
