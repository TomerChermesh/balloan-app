import { XIcon } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/utils/cn'

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogClose = DialogPrimitive.Close

type DialogContentProps = React.ComponentProps<typeof DialogPrimitive.Content>

const DialogContent: React.FC<DialogContentProps> = ({ className, children, ...props }) => {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        dir="rtl"
        className={cn(
          'fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border bg-card p-6 shadow-xl',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close className="absolute top-4 end-4 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:outline-none">
          <XIcon className="size-4" />
          <span className="sr-only">סגירה</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

type DialogHeaderProps = React.ComponentProps<'div'>

const DialogHeader: React.FC<DialogHeaderProps> = ({ className, ...props }) => {
  return <div className={cn('flex flex-col gap-1.5 pe-6 text-start', className)} {...props} />
}

type DialogFooterProps = React.ComponentProps<'div'>

const DialogFooter: React.FC<DialogFooterProps> = ({ className, ...props }) => {
  return <div className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props} />
}

type DialogTitleProps = React.ComponentProps<typeof DialogPrimitive.Title>

const DialogTitle: React.FC<DialogTitleProps> = ({ className, ...props }) => {
  return <DialogPrimitive.Title className={cn('text-lg font-semibold', className)} {...props} />
}

type DialogDescriptionProps = React.ComponentProps<typeof DialogPrimitive.Description>

const DialogDescription: React.FC<DialogDescriptionProps> = ({ className, ...props }) => {
  return <DialogPrimitive.Description className={cn('text-sm text-muted-foreground', className)} {...props} />
}

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription }
