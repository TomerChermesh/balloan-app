import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { deleteDoc, doc, getDoc, getDocs, collection, serverTimestamp, setDoc, updateDoc, Timestamp } from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const PROJECT_ID = 'demo-balloan'
const ALICE = 'alice'
const BOB = 'bob'

let env: RulesTestEnvironment

const validLoan = () => ({
  name: 'הלוואה לרכב',
  lender: 'בנק לדוגמה',
  principal: 100000,
  annualInterestType: 'prime',
  fixedAnnualRate: null,
  primeSpread: -0.5,
  repaymentMethod: 'partial_balloon',
  durationMonths: 36,
  balloonAmount: 40000,
  prepaymentPenaltyType: 'percentage',
  prepaymentPenaltyValue: 1.5,
  upfrontFees: 0,
  notes: '',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
})

const validUser = () => ({ displayName: 'Alice', email: 'alice@example.com', createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
const validSettings = () => ({ primeRate: 6, currency: 'ILS', updatedAt: serverTimestamp() })

const dbAs = (uid: string) => env.authenticatedContext(uid).firestore()
const anonDb = () => env.unauthenticatedContext().firestore()

async function seed() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    const now = Timestamp.now()
    for (const uid of [ALICE, BOB]) {
      await setDoc(doc(db, 'users', uid), { displayName: uid, email: `${uid}@example.com`, createdAt: now, updatedAt: now })
      await setDoc(doc(db, 'users', uid, 'loans', 'loan1'), { ...validLoan(), createdAt: now, updatedAt: now })
      await setDoc(doc(db, 'users', uid, 'settings', 'main'), { primeRate: 6, currency: 'ILS', updatedAt: now })
    }
  })
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync(resolve(import.meta.dirname, '../../firestore.rules'), 'utf8') },
  })
})

afterAll(async () => {
  await env?.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
  await seed()
})

describe('cross-user isolation', () => {
  it('User A can read their own data', async () => {
    const db = dbAs(ALICE)
    await assertSucceeds(getDoc(doc(db, 'users', ALICE)))
    await assertSucceeds(getDoc(doc(db, 'users', ALICE, 'loans', 'loan1')))
    await assertSucceeds(getDocs(collection(db, 'users', ALICE, 'loans')))
    await assertSucceeds(getDoc(doc(db, 'users', ALICE, 'settings', 'main')))
  })

  it("User A cannot read User B's profile, loans or settings", async () => {
    const db = dbAs(ALICE)
    await assertFails(getDoc(doc(db, 'users', BOB)))
    await assertFails(getDoc(doc(db, 'users', BOB, 'loans', 'loan1')))
    await assertFails(getDocs(collection(db, 'users', BOB, 'loans')))
    await assertFails(getDoc(doc(db, 'users', BOB, 'settings', 'main')))
  })

  it("User A cannot create, update or delete User B's loans", async () => {
    const db = dbAs(ALICE)
    await assertFails(setDoc(doc(db, 'users', BOB, 'loans', 'new'), validLoan()))
    await assertFails(updateDoc(doc(db, 'users', BOB, 'loans', 'loan1'), { name: 'hacked', updatedAt: serverTimestamp() }))
    await assertFails(deleteDoc(doc(db, 'users', BOB, 'loans', 'loan1')))
  })

  it("User A cannot modify User B's profile or settings", async () => {
    const db = dbAs(ALICE)
    await assertFails(updateDoc(doc(db, 'users', BOB), { displayName: 'hacked', updatedAt: serverTimestamp() }))
    await assertFails(setDoc(doc(db, 'users', BOB, 'settings', 'main'), validSettings()))
    await assertFails(deleteDoc(doc(db, 'users', BOB, 'settings', 'main')))
  })

  it('unauthenticated users are denied everything', async () => {
    const db = anonDb()
    await assertFails(getDoc(doc(db, 'users', ALICE)))
    await assertFails(getDocs(collection(db, 'users', ALICE, 'loans')))
    await assertFails(setDoc(doc(db, 'users', ALICE, 'loans', 'x'), validLoan()))
  })

  it('unknown collections are denied', async () => {
    await assertFails(getDoc(doc(dbAs(ALICE), 'other', 'doc')))
    await assertFails(setDoc(doc(dbAs(ALICE), 'other', 'doc'), { a: 1 }))
    await assertFails(getDocs(collection(dbAs(ALICE), 'users')))
  })
})

describe('user document', () => {
  it('owner can create and update their profile, keeping createdAt', async () => {
    await env.clearFirestore()
    const db = dbAs(ALICE)
    await assertSucceeds(setDoc(doc(db, 'users', ALICE), validUser()))
    await assertSucceeds(updateDoc(doc(db, 'users', ALICE), { displayName: 'Alice B', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(db, 'users', ALICE), { createdAt: Timestamp.fromMillis(0), updatedAt: serverTimestamp() }))
  })

  it('rejects unknown fields', async () => {
    const db = dbAs(ALICE)
    await assertFails(updateDoc(doc(db, 'users', ALICE), { isAdmin: true, updatedAt: serverTimestamp() }))
  })

  it('only the owner can delete the profile', async () => {
    await assertFails(deleteDoc(doc(dbAs(BOB), 'users', ALICE)))
    await assertSucceeds(deleteDoc(doc(dbAs(ALICE), 'users', ALICE)))
  })
})

describe('loan validation', () => {
  const loanRef = (id = 'new') => doc(dbAs(ALICE), 'users', ALICE, 'loans', id)

  it('accepts a valid loan and owner can update and delete it', async () => {
    await assertSucceeds(setDoc(loanRef(), validLoan()))
    await assertSucceeds(updateDoc(loanRef(), { name: 'שם חדש', updatedAt: serverTimestamp() }))
    await assertSucceeds(deleteDoc(loanRef()))
  })

  it.each([
    ['unknown field', { extra: 'x' }],
    ['empty name', { name: '' }],
    ['non-string lender', { lender: 5 }],
    ['zero principal', { principal: 0 }],
    ['string principal', { principal: '100000' }],
    ['bad interest type', { annualInterestType: 'variable' }],
    ['prime with fixed rate set', { fixedAnnualRate: 5 }],
    ['fractional duration', { durationMonths: 12.5 }],
    ['balloon >= principal', { balloonAmount: 100000 }],
    ['bad repayment method', { repaymentMethod: 'bullet' }],
    ['penalty percentage > 100', { prepaymentPenaltyValue: 150 }],
    ['negative fees', { upfrontFees: -1 }],
    ['client-chosen updatedAt', { updatedAt: Timestamp.fromMillis(0) }],
    ['client-chosen createdAt', { createdAt: Timestamp.fromMillis(0) }],
  ])('rejects %s', async (_label, patch) => {
    await assertFails(setDoc(loanRef(), { ...validLoan(), ...patch }))
  })

  it('rejects stale balloon values for amortizing loans', async () => {
    await assertFails(setDoc(loanRef(), { ...validLoan(), repaymentMethod: 'amortizing', balloonAmount: 40000 }))
    await assertSucceeds(setDoc(loanRef(), { ...validLoan(), repaymentMethod: 'amortizing', balloonAmount: 0 }))
  })

  it('requires full balloon to equal the principal', async () => {
    await assertFails(setDoc(loanRef(), { ...validLoan(), repaymentMethod: 'full_balloon', balloonAmount: 50000 }))
    await assertSucceeds(setDoc(loanRef(), { ...validLoan(), repaymentMethod: 'full_balloon', balloonAmount: 100000 }))
  })

  it('validates fixed-rate loans', async () => {
    const fixed = { ...validLoan(), annualInterestType: 'fixed', fixedAnnualRate: 6.1, primeSpread: null }
    await assertSucceeds(setDoc(loanRef(), fixed))
    await assertFails(setDoc(loanRef('b'), { ...fixed, primeSpread: 1 }))
    await assertFails(setDoc(loanRef('c'), { ...fixed, fixedAnnualRate: -1 }))
  })

  it('missing fields are rejected', async () => {
    const { notes: _notes, ...withoutNotes } = validLoan()
    await assertFails(setDoc(loanRef(), withoutNotes))
  })

  it('cannot change createdAt on update', async () => {
    await assertFails(updateDoc(loanRef('loan1'), { createdAt: Timestamp.fromMillis(0), updatedAt: serverTimestamp() }))
  })
})

describe('settings validation', () => {
  const ref = (id = 'main') => doc(dbAs(ALICE), 'users', ALICE, 'settings', id)

  it('accepts a valid prime rate', async () => {
    await assertSucceeds(setDoc(ref(), validSettings()))
  })

  it.each([
    ['negative prime', { primeRate: -1 }],
    ['prime too high', { primeRate: 80 }],
    ['wrong currency', { currency: 'USD' }],
    ['extra field', { theme: 'dark' }],
  ])('rejects %s', async (_label, patch) => {
    await assertFails(setDoc(ref(), { ...validSettings(), ...patch }))
  })

  it('only the "main" settings document is allowed', async () => {
    await assertFails(setDoc(ref('other'), validSettings()))
  })
})
