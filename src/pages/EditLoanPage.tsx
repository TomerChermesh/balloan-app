import type * as React from 'react'
import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { updateLoan } from '@/api/loans'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { LoanForm } from '@/components/loans/LoanForm'
import { Button } from '@/components/ui/button'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useUserData } from '@/hooks/use-user-data'
import { getErrorMessage } from '@/utils/error'
import { loanToFormValues } from '@/utils/loan-form'

export const EditLoanPage: React.FC = () => {
  const { loanId = '' } = useParams()
  const { uid, loans, loansError, retry } = useUserData()
  const navigate = useNavigate()
  const loan = loans?.find((l) => l.id === loanId)
  useDocumentTitle(loan ? `עריכת ${loan.name}` : 'עריכת הצעה')

  // Snapshot initial values once so live Firestore updates don't reset the user's draft.
  const loaded = Boolean(loan)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const defaultValues = useMemo(() => (loan ? loanToFormValues(loan) : null), [loaded, loanId])

  if (loansError) return <ErrorState message={getErrorMessage(loansError)} onRetry={retry} />
  if (loans === null) return <LoadingState variant="skeleton" />
  if (!loan || !defaultValues) {
    return (
      <ErrorState
        title="ההצעה לא נמצאה"
        message="ייתכן שההצעה נמחקה או שהקישור שגוי."
        action={
          <Button asChild>
            <Link to="/dashboard">חזרה להצעות</Link>
          </Button>
        }
      />
    )
  }

  return (
    <>
      <PageHeader title={`עריכת ״${loan.name}״`} description={loan.lender} back={<BackLink to={`/loans/${loan.id}`} label="חזרה לפרטי ההצעה" />} />
      <LoanForm
        key={loan.id}
        defaultValues={defaultValues}
        submitLabel="שמירת שינויים"
        onCancel={() => navigate(`/loans/${loan.id}`)}
        onSubmit={async (input) => {
          try {
            await updateLoan(uid, loan.id, input)
            toast.success('השינויים נשמרו')
            navigate(`/loans/${loan.id}`, { replace: true })
          } catch (error) {
            toast.error(getErrorMessage(error))
          }
        }}
      />
    </>
  )
}
