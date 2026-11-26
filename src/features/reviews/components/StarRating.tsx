import { cn } from '@/shared/lib/cn'
import { RoundedStarIcon } from '@/shared/ui/icons'

/** Five 20px stars, 4px apart; rounded to the nearest whole star. */
export function StarRating({ rating, className }: { rating: number; className?: string }) {
  const filled = Math.round(rating)
  return (
    <span className={cn('flex gap-1', className)}>
      <span className="sr-only">{`Rated ${Number(rating.toFixed(1))} out of 5`}</span>
      {Array.from({ length: 5 }, (_, index) => (
        <RoundedStarIcon
          key={index}
          className={cn('size-5', index < filled ? 'text-star' : 'text-track')}
        />
      ))}
    </span>
  )
}
