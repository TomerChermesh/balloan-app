import { AlertDialog as AlertDialogPrimitive } from 'radix-ui'
import type * as React from 'react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/utils/cn'

const AlertDialog = AlertDialogPrimitive.Root
const AlertDialogTrigger = AlertDialogPrimitive.Trigger

type AlertDialogContentProps = React.ComponentProps<typeof AlertDialogPrimitive.Content>

const AlertDialogContent: React.FC<AlertDialogContentProps> = ({ className, ...props }) => {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <AlertDialogPrimitive.Content
        dir="rtl"
        className={cn(
          'fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border bg-card p-6 shadow-xl',
          'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
          className,
        )}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  )
}

type AlertDialogHeaderProps = React.ComponentProps<'div'>

const AlertDialogHeader: React.FC<AlertDialogHeaderProps> = ({ className, ...props }) => {
  return <div className={cn('flex flex-col gap-2 text-start', className)} {...props} />
}

type AlertDialogFooterProps = React.ComponentProps<'div'>

const AlertDialogFooter: React.FC<AlertDialogFooterProps> = ({ className, ...props }) => {
  return <div className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props} />
}

type AlertDialogTitleProps = React.ComponentProps<typeof AlertDialogPrimitive.Title>

const AlertDialogTitle: React.FC<AlertDialogTitleProps> = ({ className, ...props }) => {
  return <AlertDialogPrimitive.Title className={cn('text-lg font-semibold', className)} {...props} />
}

type AlertDialogDescriptionProps = React.ComponentProps<typeof AlertDialogPrimitive.Description>

const AlertDialogDescription: React.FC<AlertDialogDescriptionProps> = ({ className, ...props }) => {
  return <AlertDialogPrimitive.Description className={cn('text-sm text-muted-foreground', className)} {...props} />
}

type AlertDialogActionProps = React.ComponentProps<typeof AlertDialogPrimitive.Action>

const AlertDialogAction: React.FC<AlertDialogActionProps> = ({ className, ...props }) => {
  return <AlertDialogPrimitive.Action className={cn(buttonVariants({ variant: 'destructive' }), className)} {...props} />
}

type AlertDialogCancelProps = React.ComponentProps<typeof AlertDialogPrimitive.Cancel>

const AlertDialogCancel: React.FC<AlertDialogCancelProps> = ({ className, ...props }) => {
  return <AlertDialogPrimitive.Cancel className={cn(buttonVariants({ variant: 'outline' }), className)} {...props} />
}

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
}
