import { Label as LabelPrimitive } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/utils/cn'

type LabelProps = React.ComponentProps<typeof LabelPrimitive.Root>

const Label: React.FC<LabelProps> = ({ className, ...props }) => {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn('flex items-center gap-1.5 text-sm font-medium leading-none select-none peer-disabled:opacity-50', className)}
      {...props}
    />
  )
}

export { Label }
