import type * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { createLoan } from '@/api/loans'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { LoanForm } from '@/components/loans/LoanForm'
import { EMPTY_LOAN_FORM } from '@/constants/form'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useUserData } from '@/hooks/use-user-data'
import { getErrorMessage } from '@/utils/error'

export const NewLoanPage: React.FC = () => {
  useDocumentTitle('הצעה חדשה')
  const { uid } = useUserData()
  const navigate = useNavigate()

  return (
    <>
      <PageHeader title="הוספת הצעת הלוואה" description="הזינו את פרטי ההצעה כפי שקיבלתם מהגוף המלווה. החישוב מתעדכן תוך כדי הקלדה." back={<BackLink to="/dashboard" label="חזרה להצעות" />} />
      <LoanForm
        defaultValues={EMPTY_LOAN_FORM}
        submitLabel="שמירת ההצעה"
        onCancel={() => navigate('/dashboard')}
        onSubmit={async (input) => {
          try {
            const id = await createLoan(uid, input)
            toast.success('ההצעה נשמרה')
            navigate(`/loans/${id}`, { replace: true })
          } catch (error) {
            toast.error(getErrorMessage(error))
          }
        }}
      />
    </>
  )
}
