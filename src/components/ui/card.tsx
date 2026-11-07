import type * as React from 'react'
import { cn } from '@/utils/cn'

type CardProps = React.ComponentProps<'div'>

const Card: React.FC<CardProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card"
      className={cn('rounded-xl border bg-card text-card-foreground shadow-[0_1px_2px_rgba(20,40,59,0.04),0_4px_16px_rgba(20,40,59,0.04)]', className)}
      {...props}
    />
  )
}

type CardHeaderProps = React.ComponentProps<'div'>

const CardHeader: React.FC<CardHeaderProps> = ({ className, ...props }) => {
  return <div data-slot="card-header" className={cn('flex flex-col gap-1 p-5 pb-3', className)} {...props} />
}

type CardTitleProps = React.ComponentProps<'h3'>

const CardTitle: React.FC<CardTitleProps> = ({ className, ...props }) => {
  return <h3 data-slot="card-title" className={cn('text-base font-semibold leading-tight', className)} {...props} />
}

type CardDescriptionProps = React.ComponentProps<'p'>

const CardDescription: React.FC<CardDescriptionProps> = ({ className, ...props }) => {
  return <p data-slot="card-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
}

type CardContentProps = React.ComponentProps<'div'>

const CardContent: React.FC<CardContentProps> = ({ className, ...props }) => {
  return <div data-slot="card-content" className={cn('p-5 pt-0', className)} {...props} />
}

type CardFooterProps = React.ComponentProps<'div'>

const CardFooter: React.FC<CardFooterProps> = ({ className, ...props }) => {
  return <div data-slot="card-footer" className={cn('flex items-center gap-2 p-5 pt-0', className)} {...props} />
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter }
