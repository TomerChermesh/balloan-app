# Balloan

**[→ Open Balloan](https://balloan.tomerchermesh.com)**

Balloan is a minimal Hebrew (RTL) web app for comparing personal loan offers — especially balloon loans — side by side. Users sign in with Google, save offers to their own Firestore space, and see monthly payments, full schedules, balance charts, early-repayment simulations, and multi-offer comparisons.

> Balloan is a simulation tool, not financial advice. Calculations assume nominal annual rates, no CPI linkage, and a constant user-supplied prime rate.

**Stack:** React + Vite + TypeScript, Tailwind CSS v4, shadcn-style Radix components, Lucide, React Router, React Hook Form + Zod, Recharts, Firebase Auth (Google) + Cloud Firestore, Vitest. Hosted as a static SPA on Vercel. No custom backend.

## Screenshots

_Demo offers with made-up lenders; personal details blurred._

| Saved offers | Offer details |
| --- | --- |
| ![Dashboard with saved loan offers](docs/screenshots/dashboard.jpg) | ![Offer details with payment breakdown](docs/screenshots/offer.jpg) |
| **Side-by-side comparison** | **New offer with live calculation** |
| ![Comparison of three offers](docs/screenshots/compare.jpg) | ![New offer form with live preview](docs/screenshots/new-offer.jpg) |

<p align="center"><img src="docs/screenshots/login.jpg" alt="Google sign-in page" width="70%"></p>

## Project structure

```
src/
  app/                  Router, app shell, route error page
  api/                  Firebase client + data access: auth, loans, settings
  components/           ui/ (primitives), layout/, loans/, charts/, comparison/
  constants/            by context (loan, labels, prime, chart, form, ...)
  contexts/             React contexts (auth, user data)
  hooks/                use-*.ts hooks (context accessors, calculations, actions)
  lib/
    loan-calculations/  Pure TypeScript loan engine (+ tests)
  pages/                Route components
  providers/            AuthProvider, UserDataProvider
  schemas/              Zod form schema (+ tests)
  types/                by context (loan, calculation, comparison, chart, ...)
  utils/                by context (format, error, firestore, loan-form, ...)
firestore.rules         Security rules (owner-only, deny by default, field validation)
tests/rules/            Security rules tests (run against the Firestore emulator)
```

### Data model

```
users/{uid}                 displayName, email, photoURL, createdAt, updatedAt
users/{uid}/loans/{loanId}  User-entered loan inputs only (no derived values)
users/{uid}/settings/main   primeRate, currency ("ILS"), updatedAt
```

Rates are stored in percentage points (`5.5` means 5.5%). Every calculation — schedules, totals, comparisons — is derived on the client from the stored inputs, so changing the prime assumption updates all prime-linked offers immediately.

### Calculation engine

`src/lib/loan-calculations/` is framework-free and fully unit tested:

- Monthly rate = annual rate / 1200. Annuity payment `P = (L − B/(1+r)^n) · r / (1 − (1+r)^−n)`, with `r = 0` handled explicitly.
- Repayment methods: amortizing (Shpitzer), partial balloon, full balloon (interest-only), and equal principal.
- Money is computed in integer agorot. Each month's interest is rounded, and the final month absorbs the rounding residual, so every schedule reconciles exactly (sum of principal + balloon = loan amount).
- Early repayment: the scheduled payment for the chosen month is paid first, then the remaining principal plus the penalty (none, fixed ₪, or % of outstanding principal). No penalty applies at maturity.

## Local development

Requirements: Node.js 20.19+ or 22.12+, and Java 11+ (only for the Firebase emulators).

```bash
npm install
cp .env.example .env.local   # then fill in values — see below
npm run dev
```

### Option A — fully local with the Firebase emulators (no Firebase project needed)

```bash
# .env.local
VITE_FIREBASE_API_KEY=demo-key
VITE_FIREBASE_AUTH_DOMAIN=demo-balloan.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=demo-balloan
VITE_FIREBASE_APP_ID=demo-app
VITE_USE_FIREBASE_EMULATORS=true
```

```bash
npm run emulators   # Auth :9099, Firestore :8080, Emulator UI :4000
npm run dev         # in a second terminal
```

The Auth emulator shows a fake Google sign-in screen where you can create test users. The emulators load `firestore.rules`, so local behavior matches production rules.

### Option B — against a real Firebase project

Fill `.env.local` with your web app config (see [Firebase setup](#firebase-setup)) and keep `VITE_USE_FIREBASE_EMULATORS=false`.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run typecheck` | TypeScript project check |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (calculation engine, form mapping) |
| `npm run test:rules` | Security rules tests (starts a Firestore emulator automatically) |
| `npm run emulators` | Start Auth + Firestore emulators |
| `npm run deploy:rules` | Deploy `firestore.rules` to the active Firebase project |

## Firebase setup

1. **Create a project** at [console.firebase.google.com](https://console.firebase.google.com). Google Analytics is not needed.
2. **Enable Google sign-in:** Build → Authentication → Get started → Sign-in method → Google → Enable, and set a support email.
3. **Create Firestore:** Build → Firestore Database → Create database → Production mode, then pick a region close to your users (e.g. `europe-west1`). The region cannot be changed later.
4. **Register a web app:** Project settings → General → Your apps → Web (`</>`). Copy the config values into `.env.local`:

   | Firebase config key | Env variable |
   | --- | --- |
   | `apiKey` | `VITE_FIREBASE_API_KEY` |
   | `authDomain` | `VITE_FIREBASE_AUTH_DOMAIN` |
   | `projectId` | `VITE_FIREBASE_PROJECT_ID` |
   | `storageBucket` | `VITE_FIREBASE_STORAGE_BUCKET` |
   | `messagingSenderId` | `VITE_FIREBASE_MESSAGING_SENDER_ID` |
   | `appId` | `VITE_FIREBASE_APP_ID` |

   These values are public by design (they ship in the browser bundle). Data access is enforced by the security rules.

5. **Deploy the security rules:**

   ```bash
   npx firebase login
   npx firebase use --add          # select your project; writes .firebaserc
   npm run deploy:rules            # = firebase deploy --only firestore:rules
   ```

   Deploy rules again whenever `firestore.rules` changes. The rules allow a signed-in user to read and write only `users/{their uid}/**`, validate every loan and settings field (types, ranges, and consistency between interest type, repayment method, balloon, and penalty), require server timestamps, and deny everything else.

6. **Authorized domains:** Authentication → Settings → Authorized domains. `localhost` is included by default; add your Vercel domain(s) after deploying (see below).

No composite indexes are required; `firestore.indexes.json` is intentionally empty.

## Testing

```bash
npm test             # engine + form mapping unit tests
npm run test:rules   # security rules tests against the emulator (requires Java)
```

The rules tests cover owner access, cross-user isolation (user A cannot read, list, create, update, or delete user B's data), unauthenticated access, field whitelisting, type and range validation, timestamp enforcement, and the settings document constraints.

## GitHub

The repository is hosted at [github.com/TomerChermesh/balloan-app](https://github.com/TomerChermesh/balloan-app).

```bash
git add .
git commit -m "Balloan: loan comparison app"
git push -u origin main
```

`.env.local`, `.firebase/`, emulator logs, and `.vercel/` are git-ignored. Commit `.firebaserc` (it only holds the project alias). Never commit real `.env` files; configure environment variables in Vercel instead.

## Deploying to Vercel

1. In [Vercel](https://vercel.com/new), import the GitHub repository. The Vite preset is detected automatically: build command `npm run build`, output directory `dist`.
2. Under **Settings → Environment Variables**, add all `VITE_FIREBASE_*` variables from your web app config for Production (and Preview if you use preview deployments). Do not set `VITE_USE_FIREBASE_EMULATORS` (or set it to `false`).
3. Deploy. `vercel.json` rewrites all paths to `index.html` so client-side routes such as `/loans/:id` work on refresh.
4. In Firebase → Authentication → Settings → **Authorized domains**, add your production domain (e.g. `balloan.vercel.app` and any custom domain). Google sign-in fails with `auth/unauthorized-domain` until you do. Preview deployment URLs change per branch, so add them individually if you need sign-in on previews.

Environment variables are inlined at build time, so redeploy after changing them.

## Notes and limitations

- Sign-in uses a Google popup and falls back to a full-page redirect when the browser blocks popups.
- The prime rate is a simulation assumption, held constant for the whole loan term. It defaults to `DEFAULT_PRIME_RATE` in `src/constants/prime.ts` (4.75%, Israel's prime as of November 2026) until the user saves their own value. It is not fetched live; update the constant when the Bank of Israel changes its rate.
- The early-repayment penalty model is deliberately simplified; real penalties (e.g. capitalization fees) depend on each loan agreement.
- Comparisons highlight the lowest value per metric but never declare an overall "best" loan, and they warn when offers differ in amount or term.

## License

Copyright © 2026 Tomer Chermesh. All rights reserved. The code is published so you can read it and see how the project is built. It may not be copied, reused or deployed without permission. See [LICENSE](LICENSE).
