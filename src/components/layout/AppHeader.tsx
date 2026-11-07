import type * as React from 'react'
import { GitCompareArrowsIcon, LayoutDashboardIcon, PlusIcon, TrendingUpIcon } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useUserData } from '@/hooks/use-user-data'
import { cn } from '@/utils/cn'
import { formatPercent } from '@/utils/format'
import { BalloanLogo } from './BalloanLogo'
import { PrimeRateDialog } from './PrimeRateDialog'
import { UserMenu } from './UserMenu'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none',
    isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )

export const AppHeader: React.FC = () => {
  const { primeRate, settings } = useUserData()
  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link to="/dashboard" className="shrink-0 rounded-lg focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none" aria-label="Balloan — לוח הבקרה">
          <BalloanLogo />
        </Link>
        <nav className="ms-4 hidden items-center gap-1 md:flex" aria-label="ניווט ראשי">
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboardIcon className="size-4" aria-hidden />
            ההצעות שלי
          </NavLink>
          <NavLink to="/compare" className={navLinkClass}>
            <GitCompareArrowsIcon className="size-4" aria-hidden />
            השוואה
          </NavLink>
        </nav>
        <div className="ms-auto flex items-center gap-2">
          {settings !== undefined && (
            <PrimeRateDialog>
              <button
                type="button"
                className={cn(
                  'hidden cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none sm:inline-flex',
                  primeRate === null && 'border-amber-300 bg-warning text-warning-foreground hover:bg-amber-100',
                )}
                title="ריבית הפריים שמשמשת לסימולציה — הנחת עבודה שלכם"
              >
                <TrendingUpIcon className="size-3.5" aria-hidden />
                {primeRate === null ? 'הגדרת פריים לסימולציה' : <>פריים (הנחה): {formatPercent(primeRate)}</>}
              </button>
            </PrimeRateDialog>
          )}
          <Button asChild size="sm" className="h-9">
            <Link to="/loans/new">
              <PlusIcon />
              <span className="hidden sm:inline">הוספת הצעה</span>
              <span className="sm:hidden">הוספה</span>
            </Link>
          </Button>
          <UserMenu />
        </div>
      </div>
      <nav className="flex border-t md:hidden" aria-label="ניווט ראשי">
        <NavLink to="/dashboard" className={({ isActive }) => cn('flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium', isActive ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground')}>
          <LayoutDashboardIcon className="size-4" aria-hidden />
          ההצעות שלי
        </NavLink>
        <NavLink to="/compare" className={({ isActive }) => cn('flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium', isActive ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground')}>
          <GitCompareArrowsIcon className="size-4" aria-hidden />
          השוואה
        </NavLink>
      </nav>
    </header>
  )
}
