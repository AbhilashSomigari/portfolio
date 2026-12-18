import type { ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/site'

type Variant = 'primary' | 'secondary' | 'ghost'

const styles: Record<Variant, string> = {
  primary: 'bg-text text-bg hover:bg-accent',
  secondary: 'border border-border-strong text-text hover:border-accent hover:text-accent',
  ghost: 'text-text-secondary hover:text-text',
}

const base =
  'inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors duration-200'

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  external = false,
  download,
  className,
}: {
  href: string
  children: ReactNode
  variant?: Variant
  external?: boolean
  download?: string
  className?: string
}) {
  const classes = cn(base, styles[variant], className)
  if (external || download) {
    return (
      <a
        href={href}
        className={classes}
        download={download}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
        {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    )
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  )
}
