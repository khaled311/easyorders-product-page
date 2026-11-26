import logoUrl from '@/assets/logo.png'
import { cn } from '@/shared/lib/cn'

/**
 * Logo exported from the Figma file at 3x (510 × 97).
 * Header: 140 × 26 on mobile, 170 × 32 on desktop. Footer: 170 × 32 everywhere.
 */
export function Logo({
  className,
  size = 'responsive',
}: {
  className?: string
  size?: 'responsive' | 'lg'
}) {
  return (
    <a href="/" aria-label="Home" className={cn('block shrink-0', className)}>
      <img
        src={logoUrl}
        alt="John Lewis & Partners"
        width={170}
        height={32}
        className={cn('object-cover', size === 'lg' ? 'h-8 w-42.5' : 'h-6.5 w-35 lg:h-8 lg:w-42.5')}
      />
    </a>
  )
}
