import { Tooltip as TooltipPrimitive } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/utils/cn'

export type SkeletonProps = React.ComponentProps<'div'>

export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => {
  return <div className={cn('animate-pulse rounded-md bg-muted', className)} {...props} />
}

export type SeparatorProps = React.ComponentProps<'div'>

export const Separator: React.FC<SeparatorProps> = ({ className, ...props }) => {
  return <div role="separator" className={cn('h-px w-full bg-border', className)} {...props} />
}

export type AlertProps = React.ComponentProps<'div'> & { variant?: 'default' | 'warning' | 'destructive' }

export const Alert: React.FC<AlertProps> = ({
  className,
  variant = 'default',
  ...props
}) => {
  return (
    <div
      role={variant === 'default' ? 'status' : 'alert'}
      className={cn(
        "flex gap-3 rounded-lg border p-3 text-sm [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
        variant === 'default' && 'border-border bg-muted/50 text-foreground [&>svg]:text-muted-foreground',
        variant === 'warning' && 'border-amber-200 bg-warning text-warning-foreground',
        variant === 'destructive' && 'border-red-200 bg-red-50 text-red-800',
        className,
      )}
      {...props}
    />
  )
}

export const TooltipProvider = TooltipPrimitive.Provider

export interface TooltipProps {
  content: React.ReactNode
  children: React.ReactNode
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children }) => {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          sideOffset={6}
          className="z-50 max-w-xs rounded-md bg-navy px-3 py-1.5 text-xs leading-relaxed text-white shadow-md data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0"
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-navy" />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}
