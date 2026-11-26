import { useId } from 'react'
import { env } from '@/config/env'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '@/shared/lib/format'
import { RoundedStarIcon } from '@/shared/ui/icons'
import type { ProductSummary } from '../../model/types'

const ratingFormatter = new Intl.NumberFormat(env.locale, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const countFormatter = new Intl.NumberFormat(env.locale)

/** Listing card: photo, brand, price, name, rating and units sold. */
export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <article className="flex min-w-0 flex-col gap-3 lg:gap-4">
      <div className="aspect-[212/284] overflow-hidden rounded-md bg-surface lg:rounded-lg">
        <img
          src={product.image}
          alt={product.name}
          width={212}
          height={284}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </div>
      <div className="flex flex-col gap-1.5 lg:gap-2">
        <div className="flex flex-col gap-1 lg:gap-1.5">
          <div className="flex flex-col gap-[4.4px] tracking-[-0.15px] lg:gap-1.5 lg:tracking-[-0.2px]">
            <h3 className="text-sm/[1.4] font-semibold text-ink-soft lg:text-lg/[1.4]">
              {product.brand}
            </h3>
            <p className="text-base/[1.4] font-semibold text-ink lg:text-xl/[1.4]">
              {formatMoney(product.price)}
            </p>
          </div>
          {/* Figma's name box is auto-width and may run a few px past the card, so it gets that room. */}
          <p className="text-[13px]/[1.2] text-hint lg:-me-1 lg:text-base/[1.2]">{product.name}</p>
        </div>
        <p className="flex items-center gap-1.5 text-xs/[1.6] whitespace-nowrap lg:gap-2 lg:text-base/[1.6]">
          <RoundedStarIcon aria-hidden className="size-3 text-star lg:size-6" />
          <span className="text-ink-deep">
            <span className="sr-only">Rated </span>
            {ratingFormatter.format(product.rating)}
          </span>
          <span aria-hidden className="size-[3px] rounded-full bg-dot lg:size-1" />
          <span className="text-subtle">{countFormatter.format(product.soldCount)} Sold</span>
        </p>
      </div>
    </article>
  )
}

interface ProductShelfProps {
  title: string
  products: ProductSummary[]
  onViewAll: () => void
}

/**
 * A titled row of product cards ("Related Product", "Popular this week").
 * Figma: 5 × 212px cards 35px apart on desktop; a 2-column grid of 6 on mobile.
 */
export function ProductShelf({ title, products, onViewAll }: ProductShelfProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId}>
      <div className="flex items-end justify-between gap-4">
        <h2
          id={titleId}
          className="text-2xl/[1.2] font-semibold text-ink-soft lg:text-[28px]/[1.2] lg:text-ink"
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="shrink-0 text-base/[1.2] font-medium text-body underline decoration-from-font [text-underline-position:from-font] hover:text-ink"
        >
          View All
          <span className="sr-only"> {title}</span>
        </button>
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 lg:mt-6 lg:grid-cols-5 lg:gap-x-8.75">
        {products.slice(0, 6).map((product, index) => (
          // Desktop shows one row of five; mobile and tablet show six.
          <li key={product.id} className={cn(index >= 5 && 'lg:hidden')}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  )
}
