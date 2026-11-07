import { Avatar as AvatarPrimitive } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/utils/cn'

type AvatarProps = React.ComponentProps<typeof AvatarPrimitive.Root>

const Avatar: React.FC<AvatarProps> = ({ className, ...props }) => {
  return <AvatarPrimitive.Root className={cn('relative flex size-8 shrink-0 overflow-hidden rounded-full', className)} {...props} />
}

type AvatarImageProps = React.ComponentProps<typeof AvatarPrimitive.Image>

const AvatarImage: React.FC<AvatarImageProps> = ({ className, ...props }) => {
  return <AvatarPrimitive.Image className={cn('aspect-square size-full', className)} referrerPolicy="no-referrer" {...props} />
}

type AvatarFallbackProps = React.ComponentProps<typeof AvatarPrimitive.Fallback>

const AvatarFallback: React.FC<AvatarFallbackProps> = ({ className, ...props }) => {
  return (
    <AvatarPrimitive.Fallback
      className={cn('flex size-full items-center justify-center rounded-full bg-accent text-sm font-medium text-accent-foreground', className)}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback }
