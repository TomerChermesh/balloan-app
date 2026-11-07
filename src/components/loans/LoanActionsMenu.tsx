import type * as React from 'react'
import { CopyIcon, EyeIcon, Loader2Icon, MoreVerticalIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { Loan } from '@/types/loan'

export interface LoanActionsMenuProps {
  loan: Loan
  pending: boolean
  onDuplicate: () => void
  onDelete: () => void
}

export const LoanActionsMenu: React.FC<LoanActionsMenuProps> = ({ loan, pending, onDuplicate, onDelete }) => {
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`פעולות עבור ${loan.name}`} disabled={pending}>
          {pending ? <Loader2Icon className="animate-spin" /> : <MoreVerticalIcon />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link to={`/loans/${loan.id}`}>
            <EyeIcon />
            צפייה
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={`/loans/${loan.id}/edit`}>
            <PencilIcon />
            עריכה
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onDuplicate}>
          <CopyIcon />
          שכפול
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2Icon />
          מחיקה
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
