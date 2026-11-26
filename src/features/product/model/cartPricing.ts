import { resolvePrice } from './pricing'
import type { Product } from './types'
import { maxQuantityFor } from './variants'

/** What a cart line for this product should say today, according to the latest product data. */
export interface LiveLineData {
  name: string
  slug: string
  unitPrice: number
  compareAtPrice: number | null
  maxQuantity: number
}

/**
 * Current price, sale price and limit for one of this product's cart lines, or `null` when the
 * line can no longer be bought (the variant was removed or sold out, or the product now has
 * variants and the line was added without one).
 *
 * Cart lines are snapshots taken when the item was added. Running them through this whenever
 * the product is loaded keeps a stored cart from showing an old price or discount.
 */
export function liveLineData(product: Product, variantId: string | null): LiveLineData | null {
  const variant = variantId ? product.variants.find((entry) => entry.id === variantId) : null
  if (variantId && !variant) return null
  if (!variantId && product.variants.length > 0) return null

  const maxQuantity = maxQuantityFor(product, variant ?? null)
  if (maxQuantity < 1) return null

  const price = resolvePrice(product, variant)
  return {
    name: product.name,
    slug: product.slug,
    unitPrice: price.current,
    compareAtPrice: price.compareAt,
    maxQuantity,
  }
}
