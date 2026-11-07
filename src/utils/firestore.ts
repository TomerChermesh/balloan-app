import { Timestamp } from 'firebase/firestore'

/** Defensive readers for untyped Firestore document fields. */
export const toDate = (v: unknown): Date | null => (v instanceof Timestamp ? v.toDate() : null)

export const toNumber = (v: unknown, fallback = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)

export const toNumberOrNull = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

export const toStringValue = (v: unknown): string => (typeof v === 'string' ? v : '')

export const toOneOf = <T extends string>(values: readonly T[], v: unknown, fallback: T): T =>
  values.includes(v as T) ? (v as T) : fallback
