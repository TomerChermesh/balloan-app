import { LogOutIcon, SlidersHorizontalIcon } from 'lucide-react'
import type * as React from 'react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/use-auth'
import { getErrorMessage } from '@/utils/error'
import { getInitials } from '@/utils/user'
import { PrimeRateDialog } from './PrimeRateDialog'

export const UserMenu: React.FC = () => {
  const { user, signOut } = useAuth()
  const [signingOut, setSigningOut] = useState(false)
  const [primeDialogOpen, setPrimeDialogOpen] = useState(false)
  if (!user) return null

  return (
    <>
    <PrimeRateDialog open={primeDialogOpen} onOpenChange={setPrimeDialogOpen} />
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none sm:pe-3"
          aria-label={`תפריט משתמש: ${user.displayName ?? user.email ?? ''}`}
        >
          <Avatar>
            {user.photoURL && <AvatarImage src={user.photoURL} alt="" />}
            <AvatarFallback>{getInitials(user.displayName, user.email)}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-32 truncate text-sm font-medium sm:block">{user.displayName ?? user.email}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <div className="truncate font-medium">{user.displayName}</div>
          <div className="truncate text-xs font-normal text-muted-foreground">{user.email}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => setPrimeDialogOpen(true)}>
          <SlidersHorizontalIcon />
          ריבית פריים לסימולציה
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={signingOut}
          onSelect={async () => {
            setSigningOut(true)
            try {
              await signOut()
            } catch (error) {
              toast.error(getErrorMessage(error))
              setSigningOut(false)
            }
          }}
        >
          <LogOutIcon />
          התנתקות
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    </>
  )
}
