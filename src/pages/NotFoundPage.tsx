import type * as React from 'react'
import { CompassIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/states'
import { useDocumentTitle } from '@/hooks/use-document-title'

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('העמוד לא נמצא')
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl items-center px-4">
      <EmptyState
        icon={CompassIcon}
        title="העמוד לא נמצא"
        description="הקישור שגוי או שהעמוד הוסר."
        className="w-full"
        action={
          <Button asChild>
            <Link to="/dashboard">ללוח הבקרה</Link>
          </Button>
        }
      />
    </main>
  )
}
