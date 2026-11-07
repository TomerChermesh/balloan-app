import { ArrowRightIcon } from 'lucide-react'
import type * as React from 'react'
import { Link } from 'react-router-dom'

export interface BackLinkProps {
  to: string
  label: string
}

export const BackLink: React.FC<BackLinkProps> = ({ to, label }) => {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground focus-visible:underline focus-visible:outline-none">
      <ArrowRightIcon className="size-4" aria-hidden />
      {label}
    </Link>
  )
}
