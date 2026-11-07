import type * as React from 'react'
import { cn } from '@/utils/cn'

export interface BalloanMarkProps {
  className?: string
}

export const BalloanMark: React.FC<BalloanMarkProps> = ({ className }) => {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={cn('size-8', className)}>
      <rect width="32" height="32" rx="8" fill="#14283B" />
      <ellipse cx="16" cy="13" rx="7" ry="8" fill="#0D9488" />
      <path d="M16 21l-1.6 2.2h3.2L16 21z" fill="#0D9488" />
      <path d="M16 23.2c0 2 1.2 3 0 4.8" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
      <ellipse cx="13.4" cy="10.4" rx="1.6" ry="2.4" fill="#fff" fillOpacity=".35" />
    </svg>
  )
}

export interface BalloanLogoProps {
  className?: string
  size?: 'md' | 'lg'
}

export const BalloanLogo: React.FC<BalloanLogoProps> = ({ className, size = 'md' }) => {
  return (
    <span className={cn('inline-flex items-center gap-2', className)} dir="ltr">
      <BalloanMark className={size === 'lg' ? 'size-11' : 'size-8'} />
      <span className={cn('font-brand font-semibold tracking-tight text-navy', size === 'lg' ? 'text-3xl' : 'text-xl')}>
        Ball<span className="text-teal">oan</span>
      </span>
    </span>
  )
}
