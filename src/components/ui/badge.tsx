import { cva, type VariantProps } from 'class-variance-authority'
import type * as React from 'react'
import { cn } from '@/utils/cn'

const badgeVariants = cva('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3', {
  variants: {
    variant: {
      default: 'bg-accent text-accent-foreground',
      secondary: 'bg-secondary text-secondary-foreground',
      outline: 'border text-foreground',
      warning: 'bg-warning text-warning-foreground',
      success: 'bg-emerald-50 text-emerald-700',
    },
  },
  defaultVariants: { variant: 'default' },
})

type BadgeProps = React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>

const Badge: React.FC<BadgeProps> = ({ className, variant, ...props }) => {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge }
