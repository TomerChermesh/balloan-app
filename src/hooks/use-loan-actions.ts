import { useCallback, useRef, useState } from 'react'
import { toast } from 'sonner'
import { createLoan, deleteLoan } from '@/api/loans'
import { useUserData } from '@/hooks/use-user-data'
import type { Loan, LoanActions } from '@/types/loan'
import { getErrorMessage } from '@/utils/error'
import { duplicateLoanValues } from '@/utils/loan-form'

/** Duplicate / delete actions with in-flight guards to avoid duplicate submissions. */
export const useLoanActions = (): LoanActions => {
  const { uid } = useUserData()
  const [pendingId, setPendingId] = useState<string | null>(null)
  const inFlight = useRef(new Set<string>())

  const run = useCallback(async <T,>(id: string, action: () => Promise<T>): Promise<T | undefined> => {
    if (inFlight.current.has(id)) return undefined
    inFlight.current.add(id)
    setPendingId(id)
    try {
      return await action()
    } catch (error) {
      toast.error(getErrorMessage(error))
      return undefined
    } finally {
      inFlight.current.delete(id)
      setPendingId(null)
    }
  }, [])

  const duplicate = useCallback(
    (loan: Loan) =>
      run(loan.id, async () => {
        const newId = await createLoan(uid, duplicateLoanValues(loan))
        toast.success('ההצעה שוכפלה')
        return newId
      }),
    [run, uid],
  )

  const remove = useCallback(
    (loan: Loan) =>
      run(loan.id, async () => {
        await deleteLoan(uid, loan.id)
        toast.success('ההצעה נמחקה')
        return true
      }),
    [run, uid],
  )

  return { duplicate, remove, pendingId }
}
