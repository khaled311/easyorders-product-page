import type { Product, Selection, Variant } from './types'

/** Default cap per cart line when the merchant doesn't track stock. */
export const MAX_QUANTITY_PER_LINE = 10

type StockSource = Pick<Product, 'trackStock' | 'allowOutOfStockOrders'>

/**
 * EasyOrders stock semantics (same as their storefront):
 * - `track_stock: false` → quantities are ignored (they're all 0 in this product) → purchasable.
 * - `track_stock: true`  → purchasable while stock > 0, or at 0 when the merchant allows
 *   out-of-stock orders (`disable_orders_for_no_stock: false`).
 */
export function isVariantPurchasable(product: StockSource, variant: Variant): boolean {
  return !product.trackStock || variant.stock > 0 || product.allowOutOfStockOrders
}

function matches(variant: Variant, selection: Selection): boolean {
  return Object.entries(selection).every(
    ([variation, option]) => option === undefined || variant.options[variation] === option,
  )
}

/** Every variation has a chosen option. */
export function isSelectionComplete(product: Pick<Product, 'variations'>, selection: Selection) {
  return product.variations.every((variation) => selection[variation.name] !== undefined)
}

export function missingVariations(product: Pick<Product, 'variations'>, selection: Selection) {
  return product.variations.filter((variation) => selection[variation.name] === undefined)
}

/** The variant matching a complete selection, or `null`. */
export function findVariant(
  product: Pick<Product, 'variations' | 'variants'>,
  selection: Selection,
) {
  if (!isSelectionComplete(product, selection)) return null
  return product.variants.find((variant) => matches(variant, selection)) ?? null
}

/**
 * Can the shopper pick `option` for `variation`, given what else is already chosen?
 * True when at least one purchasable variant exists with that option plus the other choices.
 * This drives the disabled state of each swatch/button.
 */
export function isOptionAvailable(
  product: Pick<Product, 'variants' | 'trackStock' | 'allowOutOfStockOrders'>,
  selection: Selection,
  variation: string,
  option: string,
): boolean {
  if (product.variants.length === 0) return true
  const candidate: Selection = { ...selection, [variation]: option }
  return product.variants.some(
    (variant) => matches(variant, candidate) && isVariantPurchasable(product, variant),
  )
}

/**
 * Applies a choice and drops any other choice it makes impossible, so the selection never
 * points at a combination that doesn't exist (e.g. picking a color that lacks the chosen size).
 */
export function selectOption(
  product: Pick<Product, 'variants' | 'trackStock' | 'allowOutOfStockOrders' | 'variations'>,
  selection: Selection,
  variation: string,
  option: string,
): Selection {
  const next: Record<string, string | undefined> = { ...selection, [variation]: option }
  for (const other of product.variations) {
    const chosen = next[other.name]
    if (other.name === variation || chosen === undefined) continue
    const others: Record<string, string | undefined> = { ...next, [other.name]: undefined }
    if (!isOptionAvailable(product, others, other.name, chosen)) next[other.name] = undefined
  }
  return next
}

/**
 * Initial selection: preselect the first purchasable option of visual variations (the gallery
 * reflects it); leave the rest for the shopper to choose deliberately (e.g. size).
 */
export function initialSelection(
  product: Pick<Product, 'variants' | 'trackStock' | 'allowOutOfStockOrders' | 'variations'>,
) {
  let selection: Selection = {}
  for (const variation of product.variations) {
    if (variation.kind === 'button') continue
    const first = variation.options.find((option) =>
      isOptionAvailable(product, selection, variation.name, option.name),
    )
    if (first) selection = { ...selection, [variation.name]: first.name }
  }
  return selection
}

/** Upper bound for the quantity selector / a cart line. */
export function maxQuantityFor(
  product: Pick<Product, 'trackStock' | 'stock' | 'allowOutOfStockOrders'>,
  variant: Variant | null,
) {
  if (!product.trackStock) return MAX_QUANTITY_PER_LINE
  const stock = variant ? variant.stock : product.stock
  if (stock <= 0) return product.allowOutOfStockOrders ? MAX_QUANTITY_PER_LINE : 0
  return Math.min(stock, MAX_QUANTITY_PER_LINE)
}
