import type { Product, ResolvedPrice, Selection, Variant } from './types'

function toResolved(price: number, sale: number | null): ResolvedPrice {
  if (sale === null || sale <= 0 || sale >= price) {
    return { current: price, compareAt: null, discountPercent: null }
  }
  return {
    current: sale,
    compareAt: price,
    discountPercent: Math.round(((price - sale) / price) * 100),
  }
}

/**
 * Price of the product or of one variant — the same rule the EasyOrders storefront uses
 * (verified on the live store for this product: variants priced 190 with `sale_price: 0` show
 * "190 EGP" with no discount, even though the product itself has `sale_price: 160`):
 *
 * - A variant is priced by its own `price` / `sale_price` only. `sale_price: 0` means no sale.
 * - The product-level `price` / `sale_price` apply only to products without variants.
 */
export function resolvePrice(
  product: Pick<Product, 'price' | 'salePrice'>,
  variant?: Variant | null,
): ResolvedPrice {
  if (variant) return toResolved(variant.price, variant.salePrice)
  return toResolved(product.price, product.salePrice)
}

function matches(variant: Variant, selection: Selection): boolean {
  return Object.entries(selection).every(
    ([variation, option]) => option === undefined || variant.options[variation] === option,
  )
}

/**
 * Price to show while the selection is still incomplete: the price shared by every variant that
 * can still be chosen, or the lowest of them marked `isFrom` when they differ. This way the
 * price never "jumps" when the last option is picked.
 */
export function resolveDisplayPrice(
  product: Pick<Product, 'price' | 'salePrice' | 'variants'>,
  selection: Selection,
  variant: Variant | null,
): ResolvedPrice {
  if (variant || product.variants.length === 0) return resolvePrice(product, variant)

  const candidates = product.variants.filter((candidate) => matches(candidate, selection))
  const pool = candidates.length > 0 ? candidates : product.variants
  const prices = pool.map((candidate) => resolvePrice(product, candidate))
  const lowest = prices.reduce((min, price) => (price.current < min.current ? price : min))
  const allSame = prices.every(
    (price) => price.current === lowest.current && price.compareAt === lowest.compareAt,
  )
  return allSame ? lowest : { ...lowest, isFrom: true }
}

/** Lowest/highest current price across variants. */
export function priceRange(product: Product): { min: number; max: number } {
  const prices = product.variants.length
    ? product.variants.map((variant) => resolvePrice(product, variant).current)
    : [resolvePrice(product).current]
  return { min: Math.min(...prices), max: Math.max(...prices) }
}
