import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type DocumentData,
  type DocumentSnapshot,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { getDb } from '@/api/firebase'
import { INTEREST_TYPES, PREPAYMENT_PENALTY_TYPES, REPAYMENT_METHODS } from '@/constants/loan'
import type { Loan, LoanInput } from '@/types/loan'
import { NotFoundError } from '@/utils/error'
import { toDate, toNumber, toNumberOrNull, toOneOf, toStringValue } from '@/utils/firestore'

const loansCollection = (uid: string) => collection(getDb(), 'users', uid, 'loans')
const loanDoc = (uid: string, loanId: string) => doc(getDb(), 'users', uid, 'loans', loanId)

/** Defensive mapping from a Firestore document to a Loan; tolerates missing/legacy fields. */
const toLoan = (snapshot: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>): Loan => {
  const d = snapshot.data({ serverTimestamps: 'estimate' }) ?? {}
  return {
    id: snapshot.id,
    name: toStringValue(d.name),
    lender: toStringValue(d.lender),
    principal: toNumber(d.principal),
    annualInterestType: toOneOf(INTEREST_TYPES, d.annualInterestType, 'fixed'),
    fixedAnnualRate: toNumberOrNull(d.fixedAnnualRate),
    primeSpread: toNumberOrNull(d.primeSpread),
    repaymentMethod: toOneOf(REPAYMENT_METHODS, d.repaymentMethod, 'amortizing'),
    durationMonths: toNumber(d.durationMonths),
    balloonAmount: toNumber(d.balloonAmount),
    prepaymentPenaltyType: toOneOf(PREPAYMENT_PENALTY_TYPES, d.prepaymentPenaltyType, 'none'),
    prepaymentPenaltyValue: toNumber(d.prepaymentPenaltyValue),
    upfrontFees: toNumber(d.upfrontFees),
    notes: toStringValue(d.notes),
    createdAt: toDate(d.createdAt),
    updatedAt: toDate(d.updatedAt),
  }
}

/** Only these user-entered fields are ever written; derived results are never persisted. */
const toFirestoreFields = (input: LoanInput): LoanInput => ({
  name: input.name,
  lender: input.lender,
  principal: input.principal,
  annualInterestType: input.annualInterestType,
  fixedAnnualRate: input.fixedAnnualRate,
  primeSpread: input.primeSpread,
  repaymentMethod: input.repaymentMethod,
  durationMonths: input.durationMonths,
  balloonAmount: input.balloonAmount,
  prepaymentPenaltyType: input.prepaymentPenaltyType,
  prepaymentPenaltyValue: input.prepaymentPenaltyValue,
  upfrontFees: input.upfrontFees,
  notes: input.notes,
})

export const subscribeToLoans = (uid: string, onNext: (loans: Loan[]) => void, onError: (error: Error) => void): (() => void) => {
  const q = query(loansCollection(uid), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => onNext(snap.docs.map(toLoan)), onError)
}

export const subscribeToLoan = (uid: string, loanId: string, onNext: (loan: Loan) => void, onError: (error: Error) => void): (() => void) =>
  onSnapshot(
    loanDoc(uid, loanId),
    (snap) => (snap.exists() ? onNext(toLoan(snap)) : onError(new NotFoundError())),
    onError,
  )

export const createLoan = async (uid: string, input: LoanInput): Promise<string> => {
  const ref = await addDoc(loansCollection(uid), {
    ...toFirestoreFields(input),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export const updateLoan = async (uid: string, loanId: string, input: LoanInput): Promise<void> => {
  await updateDoc(loanDoc(uid, loanId), { ...toFirestoreFields(input), updatedAt: serverTimestamp() })
}

export const deleteLoan = async (uid: string, loanId: string): Promise<void> => {
  await deleteDoc(loanDoc(uid, loanId))
}
