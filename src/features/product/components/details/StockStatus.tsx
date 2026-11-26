import { StarIcon } from '@/shared/ui/icons'
import { cn } from '@/shared/lib/cn'
import type { Review } from '../../model/types'

interface StockStatusProps {
  inStock: boolean
  /** Units left, when the merchant tracks stock. */
  remaining?: number | undefined
  reviews: Review[]
  /** Units sold, when known (the API doesn't send it; the mock data does). */
  soldCount?: number | null | undefined
}

const LOW_STOCK = 5
const soldFormatter = new Intl.NumberFormat('en')

/**
 * Right side of the price row. With a sold count it matches the design ("1,238 Sold • ★ 4.5")
 * and only adds the stock state when it matters (low or sold out). Without one it shows the
 * stock state ("In stock") instead. The rating appears whenever there are reviews.
 */
export function StockStatus({ inStock, remaining, reviews, soldCount }: StockStatusProps) {
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : null
  const isLow = inStock && remaining !== undefined && remaining <= LOW_STOCK
  const hasSold = typeof soldCount === 'number'

  const stockLabel = !inStock ? 'Out of stock' : isLow ? `Only ${remaining} left` : 'In stock'
  const showStock = !hasSold || !inStock || isLow

  const items = [
    showStock && (
      <span
        key="stock"
        className={cn(
          'text-base leading-none text-subtle lg:text-xl',
          !inStock && 'text-danger',
          isLow && 'text-[#b45309]',
        )}
      >
        {stockLabel}
      </span>
    ),
    hasSold && (
      <span key="sold" className="text-base leading-none text-subtle lg:text-xl">
        {soldFormatter.format(soldCount)} Sold
      </span>
    ),
    average !== null && (
      <span key="rating" className="flex items-center gap-1">
        <StarIcon className="size-5 text-star lg:size-6" />
        <span className="text-xl leading-none font-semibold text-ink lg:text-2xl">
          <span className="sr-only">Rated </span>
          {average.toFixed(1)}
          <span className="sr-only"> out of 5</span>
        </span>
      </span>
    ),
  ].filter(Boolean)

  return (
    <div className="flex items-center gap-1 whitespace-nowrap lg:gap-2" data-testid="stock-status">
      {items.flatMap((item, index) =>
        index === 0
          ? [item]
          : [
              <span key={`dot-${index}`} aria-hidden className="size-1.5 rounded-full bg-dot" />,
              item,
            ],
      )}
    </div>
  )
}
