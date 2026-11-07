import { AlertTriangleIcon, Loader2Icon, type LucideIcon, RefreshCwIcon } from 'lucide-react'
import type * as React from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/misc'
import { cn } from '@/utils/cn'

export interface LoadingStateProps {
  label?: string
  variant?: 'spinner' | 'skeleton'
  className?: string
}

export const LoadingState: React.FC<LoadingStateProps> = ({ label = 'טוען…', variant = 'spinner', className }) => {
  if (variant === 'skeleton') {
    return (
      <div className={cn('space-y-4', className)} role="status" aria-live="polite">
        <span className="sr-only">{label}</span>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  }
  return (
    <div className={cn('flex min-h-48 flex-col items-center justify-center gap-3 text-muted-foreground', className)} role="status" aria-live="polite">
      <Loader2Icon className="size-6 animate-spin text-primary" aria-hidden />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  action?: React.ReactNode
  className?: string
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'משהו השתבש',
  message,
  onRetry,
  action,
  className,
}) => {
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-card px-6 py-12 text-center', className)}>
      <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-destructive">
        <AlertTriangleIcon className="size-6" aria-hidden />
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            <RefreshCwIcon />
            נסו שוב
          </Button>
        )}
        {action}
      </div>
    </div>
  )
}

export interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: React.ReactNode
  action?: React.ReactNode
  children?: React.ReactNode
  className?: string
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
  children,
  className,
}) => {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed bg-card px-6 py-14 text-center', className)}>
      <div className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
        <Icon className="size-7" aria-hidden />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-xl font-semibold">{title}</h2>
        <div className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">{description}</div>
      </div>
      {action}
      {children}
    </div>
  )
}
