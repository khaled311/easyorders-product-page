/**
 * Domain model for the product page. Components depend on these types only — never on the raw
 * API shape — so an API change is absorbed in one place (`api/product.mapper.ts`).
 */

export type VariationKind = 'image' | 'color' | 'button'

export interface VariationOption {
  id: string
  /** Stable value used for matching variants, e.g. `brown`, `40`. */
  name: string
  /** Human label, e.g. `Brown`. */
  label: string
  /** Swatch image URL or color code, depending on the variation kind. */
  swatch?: string
}

export interface Variation {
  id: string
  /** Matching key used by variants, e.g. `color`. */
  name: string
  label: string
  kind: VariationKind
  options: VariationOption[]
}

/** Variation name → option name, e.g. `{ color: 'brown', size: '40' }`. */
export type Selection = Readonly<Record<string, string | undefined>>

export interface Variant {
  id: string
  price: number
  /** `null` when the variant has no own sale price. */
  salePrice: number | null
  stock: number
  options: Readonly<Record<string, string>>
}

export interface ProductImage {
  src: string
  alt: string
  /** Set when the image belongs to a variation option (e.g. a color). */
  optionRef?: { variation: string; option: string }
}

export interface Category {
  id: string
  name: string
  slug: string
}

export interface Review {
  id: string
  author: string
  rating: number
  /** May be empty: a rating without a written review. */
  comment: string
  createdAt: string
  /** The fields below aren't in the EasyOrders payload today; the UI handles their absence. */
  avatarUrl?: string
  /** "Helpful" votes from other shoppers. */
  helpfulCount?: number
  /** Number of photos/videos attached to the review. */
  mediaCount?: number
  /** What the review talks about, used by the "Review Topics" filter. */
  topics?: string[]
}

/** A product as shown in a listing card (Related Product, Popular this week). */
export interface ProductSummary {
  id: string
  slug: string
  brand: string
  name: string
  price: number
  image: string
  rating: number
  soldCount: number
}

export interface Product {
  id: string
  slug: string
  name: string
  descriptionHtml: string
  price: number
  salePrice: number | null
  images: ProductImage[]
  variations: Variation[]
  variants: Variant[]
  categories: Category[]
  reviews: Review[]
  /** When false, stock numbers are ignored and everything is purchasable. */
  trackStock: boolean
  /**
   * EasyOrders `disable_orders_for_no_stock` (inverted). When stock is tracked but this is
   * true, a variant at 0 can still be ordered (back-order).
   */
  allowOutOfStockOrders: boolean
  stock: number
  isQuantityHidden: boolean
}

export interface ResolvedPrice {
  /** What the customer pays per unit. */
  current: number
  /** The struck-through price, only when there is a real discount. */
  compareAt: number | null
  discountPercent: number | null
  /** True when the selection is incomplete and variants differ in price ("From …"). */
  isFrom?: boolean
}
