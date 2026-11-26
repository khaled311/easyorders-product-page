export interface CartLineOption {
  label: string
  value: string
}

/**
 * A cart line is a snapshot of what the shopper saw when adding it. Prices are re-validated by
 * the backend at checkout; the client never treats them as authoritative.
 */
export interface CartLine {
  /** `${productId}:${variantId ?? 'base'}` — the same variant always merges into one line. */
  key: string
  productId: string
  variantId: string | null
  slug: string
  name: string
  image: string | null
  options: CartLineOption[]
  unitPrice: number
  compareAtPrice: number | null
  quantity: number
  maxQuantity: number
}

export type NewCartLine = Omit<CartLine, 'key' | 'quantity'>

/** The parts of a line that come from the product and can change after it was added. */
export type LineRefresh = Pick<
  CartLine,
  'name' | 'slug' | 'unitPrice' | 'compareAtPrice' | 'maxQuantity'
>

export interface SyncResult {
  /** Lines dropped because they can no longer be bought. */
  removed: CartLine[]
  /** Lines whose price changed. */
  repriced: CartLine[]
}

export type AddResult =
  | { status: 'added'; line: CartLine; added: number }
  /** Added, but capped at the line's maximum. */
  | { status: 'capped'; line: CartLine; added: number }
  /** Nothing added: line is already at its maximum, or the request was invalid. */
  | { status: 'rejected'; reason: 'max-reached' | 'invalid-quantity' | 'out-of-stock' }
