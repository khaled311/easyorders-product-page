import { z } from 'zod/mini'

/**
 * Runtime contract for the EasyOrders product endpoint. Only fields the UI uses are declared;
 * unknown fields are ignored. Lenient where the API is loose (nullable arrays, optional strings)
 * and strict where a wrong value would break the page (ids, prices).
 *
 * `zod/mini` keeps validation to a few KB of the bundle (tree-shakable functional API).
 */

const money = z.coerce.number().check(z.nonnegative())
const count = z._default(z.coerce.number().check(z.int()), 0)
const optionalText = z.nullish(z.string())

/** `null` / missing arrays become `[]`. */
const list = <T extends z.core.SomeType>(item: T) =>
  z.pipe(
    z.nullish(z.array(item)),
    z.transform((items) => items ?? []),
  )

const variationSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z._default(z.string(), 'button'),
  props: list(
    z.object({
      id: z.string(),
      name: z.string(),
      value: optionalText,
    }),
  ),
})

const variantSchema = z.object({
  id: z.string(),
  price: money,
  sale_price: z.nullish(money),
  quantity: count,
  variation_props: list(z.object({ variation: z.string(), variation_prop: z.string() })),
})

const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
})

// The endpoint is called with `join=reviews` but currently returns none; accept a loose shape.
const reviewSchema = z.object({
  id: z.string(),
  name: optionalText,
  user_name: optionalText,
  rating: z._default(z.coerce.number().check(z.gte(0), z.lte(5)), 0),
  comment: optionalText,
  review: optionalText,
  created_at: optionalText,
})

export const productDtoSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.pipe(
    optionalText,
    z.transform((value) => value ?? ''),
  ),
  price: money,
  sale_price: z.nullish(money),
  thumb: optionalText,
  images: list(z.string()),
  quantity: count,
  track_stock: z._default(z.boolean(), false),
  disable_orders_for_no_stock: z._default(z.boolean(), false),
  is_quantity_hidden: z._default(z.boolean(), false),
  variations: list(variationSchema),
  variants: list(variantSchema),
  categories: list(categorySchema),
  reviews: list(reviewSchema),
})

export type ProductDto = z.infer<typeof productDtoSchema>
