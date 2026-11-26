import { capitalize } from '@/shared/lib/format'
import type {
  Category,
  Product,
  ProductImage,
  Review,
  Variant,
  Variation,
  VariationKind,
} from '../model/types'
import type { ProductDto } from './product.schema'

const KNOWN_KINDS: readonly VariationKind[] = ['image', 'color', 'button']

function toKind(type: string): VariationKind {
  return (KNOWN_KINDS as readonly string[]).includes(type) ? (type as VariationKind) : 'button'
}

/** `0` means "no sale" in EasyOrders. */
function toSalePrice(value: number | null | undefined): number | null {
  return value && value > 0 ? value : null
}

function toVariations(dto: ProductDto): Variation[] {
  return dto.variations.map((variation) => ({
    id: variation.id,
    name: variation.name,
    label: capitalize(variation.name),
    kind: toKind(variation.type),
    options: variation.props.map((prop) => ({
      id: prop.id,
      name: prop.name,
      label: capitalize(prop.name),
      ...(prop.value ? { swatch: prop.value } : {}),
    })),
  }))
}

function toVariants(dto: ProductDto): Variant[] {
  return dto.variants.map((variant) => ({
    id: variant.id,
    price: variant.price,
    salePrice: toSalePrice(variant.sale_price),
    stock: variant.quantity,
    options: Object.fromEntries(
      variant.variation_props.map((prop) => [prop.variation, prop.variation_prop]),
    ),
  }))
}

/**
 * Gallery = product thumb + product images + images attached to image-type options
 * (e.g. one photo per color), de-duplicated and in that order.
 */
function toImages(dto: ProductDto, variations: Variation[]): ProductImage[] {
  const images: ProductImage[] = []
  const seen = new Set<string>()
  const push = (image: ProductImage) => {
    if (!image.src || seen.has(image.src)) return
    seen.add(image.src)
    images.push(image)
  }

  if (dto.thumb) push({ src: dto.thumb, alt: dto.name })
  dto.images.forEach((src, index) => push({ src, alt: `${dto.name} — view ${index + 2}` }))
  for (const variation of variations) {
    if (variation.kind !== 'image') continue
    for (const option of variation.options) {
      if (!option.swatch) continue
      push({
        src: option.swatch,
        alt: `${dto.name} — ${option.label}`,
        optionRef: { variation: variation.name, option: option.name },
      })
    }
  }
  return images
}

/** The API sometimes repeats a category name under different slugs; show each name once. */
function toCategories(dto: ProductDto): Category[] {
  const byName = new Map<string, Category>()
  for (const category of dto.categories) {
    const key = category.name.trim().toLowerCase()
    if (!byName.has(key))
      byName.set(key, { id: category.id, name: category.name, slug: category.slug })
  }
  return [...byName.values()]
}

function toReviews(dto: ProductDto): Review[] {
  return dto.reviews.map((review) => ({
    id: review.id,
    author: review.name ?? review.user_name ?? 'Anonymous',
    rating: review.rating,
    comment: review.comment ?? review.review ?? '',
    createdAt: review.created_at ?? '',
  }))
}

export function mapProduct(dto: ProductDto): Product {
  const variations = toVariations(dto)
  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.name,
    descriptionHtml: dto.description,
    price: dto.price,
    salePrice: toSalePrice(dto.sale_price),
    images: toImages(dto, variations),
    variations,
    variants: toVariants(dto),
    categories: toCategories(dto),
    reviews: toReviews(dto),
    trackStock: dto.track_stock,
    allowOutOfStockOrders: !dto.disable_orders_for_no_stock,
    stock: dto.quantity,
    isQuantityHidden: dto.is_quantity_hidden,
  }
}
