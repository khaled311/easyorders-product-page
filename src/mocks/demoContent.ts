/**
 * Mock content for the design's sections the EasyOrders API has no data for:
 * "Related Product", "Popular this week" and a populated "Product Reviews".
 *
 * Only loaded when `VITE_DEMO_SECTIONS=true` (see `useDemoContent`). Everything here uses the
 * app's own domain types, so swapping it for a real endpoint later means writing a fetcher
 * and a mapper; no component changes. Copy, people and photos come from the Figma file.
 */
import avatar1 from '@/assets/demo/avatar-1.webp'
import avatar2 from '@/assets/demo/avatar-2.webp'
import avatar3 from '@/assets/demo/avatar-3.webp'
import avatar4 from '@/assets/demo/avatar-4.webp'
import denimOvershirt from '@/assets/demo/denim-overshirt.webp'
import linenBlazer from '@/assets/demo/linen-blazer.webp'
import stripeShirt from '@/assets/demo/stripe-shirt.webp'
import utilityShirt from '@/assets/demo/utility-shirt.webp'
import wideLegJeans from '@/assets/demo/wide-leg-jeans.webp'
import { REVIEW_TOPICS } from '@/features/reviews/model/reviews'
import type { ProductSummary, Review } from '@/features/product/model/types'

export interface DemoContent {
  /** Units sold of the product on the page ("1,238 Sold" in the design). */
  soldCount: number
  related: ProductSummary[]
  popular: ProductSummary[]
  reviews: Review[]
  /** Review ids the current shopper has already marked as helpful (the design shows one). */
  helpfulVotes: string[]
}

const products: ProductSummary[] = [
  {
    id: 'demo-whistle-jeans',
    slug: 'wide-leg-cropped-jeans',
    brand: 'Whistle',
    name: 'Wide Leg Cropped Jeans, Denim',
    price: 1299,
    image: wideLegJeans,
    rating: 4.8,
    soldCount: 1238,
  },
  {
    id: 'demo-anyday-utility-shirt',
    slug: 'long-sleeve-utility-shirt',
    brand: 'John Lewis ANYDAY',
    name: 'Long Sleeve Utility Shirt, Navy, 6',
    price: 1299,
    image: utilityShirt,
    rating: 4.8,
    soldCount: 1238,
  },
  {
    id: 'demo-anyday-stripe-shirt',
    slug: 'stripe-curved-hem-shirt',
    brand: 'John Lewis ANYDAY',
    name: 'Stripe Curved Hem Shirt, Blue',
    price: 1599,
    image: stripeShirt,
    rating: 4.5,
    soldCount: 620,
  },
  {
    id: 'demo-anyday-denim-overshirt',
    slug: 'denim-overshirt',
    brand: 'John Lewis ANYDAY',
    name: 'Denim Overshirt, Mid Wash',
    price: 1999,
    image: denimOvershirt,
    rating: 4.6,
    soldCount: 238,
  },
  {
    id: 'demo-john-lewis-blazer',
    slug: 'linen-blazer',
    brand: 'John Lewis',
    name: 'Linen Blazer, Navy',
    price: 3950,
    image: linenBlazer,
    rating: 4.8,
    soldCount: 1238,
  },
  {
    // The mobile design shows six cards; the sixth repeats the utility shirt.
    id: 'demo-anyday-utility-shirt-khaki',
    slug: 'long-sleeve-utility-shirt-khaki',
    brand: 'John Lewis ANYDAY',
    name: 'Long Sleeve Utility Shirt, Navy, 6',
    price: 1299,
    image: utilityShirt,
    rating: 4.8,
    soldCount: 1238,
  },
]

const people = [
  { author: 'Darrell Steward', avatarUrl: avatar1 },
  { author: 'Darlene Robertson', avatarUrl: avatar2 },
  { author: 'Kathryn Murphy', avatarUrl: avatar3 },
  { author: 'Ronald Richards', avatarUrl: avatar4 },
] as const

/** The four reviews drawn in the design, in order. */
const designReviews: Review[] = [
  {
    id: 'review-1',
    ...people[0],
    rating: 5,
    comment: 'This is amazing product I have.',
    createdAt: '2020-07-02T15:29:00',
    helpfulCount: 127,
    mediaCount: 2,
    topics: ['Product Quality', 'Match with Description'],
  },
  {
    id: 'review-2',
    ...people[1],
    rating: 5,
    comment: 'This is amazing product I have.',
    createdAt: '2020-07-02T13:04:00',
    helpfulCount: 82,
    topics: ['Product Quality'],
  },
  {
    id: 'review-3',
    ...people[2],
    rating: 5,
    comment: 'This is amazing product I have.',
    createdAt: '2020-06-26T22:03:00',
    helpfulCount: 9,
    mediaCount: 1,
    topics: ['Shipment', 'Seller Services'],
  },
  {
    id: 'review-4',
    ...people[3],
    rating: 5,
    comment: 'This is amazing product I have.',
    createdAt: '2020-07-07T10:14:00',
    helpfulCount: 124,
    topics: ['Product Price'],
  },
]

const comments = [
  'Fits true to size and feels really comfortable.',
  'Great quality for the price.',
  'Arrived quickly and well packed.',
  'Exactly like the photos.',
  '',
  'Comfortable from day one, no break-in needed.',
  'The color is a bit darker than in the pictures.',
  '',
]

/**
 * 76 reviews in all: 19 pages of 4, matching the design's pagination. Ratings are spread so
 * the summary lands on 4.8 (64 × 5★, 9 × 4★, 2 × 3★, 1 × 2★). Deterministic, so tests and
 * screenshots are stable.
 */
function generatedReviews(): Review[] {
  const ratings = [
    ...Array<number>(60).fill(5),
    ...Array<number>(9).fill(4),
    ...Array<number>(2).fill(3),
    2,
  ]
  // Mix the lower ratings in instead of putting them all on the last pages.
  const order = ratings.map((rating, index) => ({ rating, key: (index * 37) % ratings.length }))
  order.sort((a, b) => a.key - b.key)

  return order.map(({ rating }, index) => {
    const person = people[index % people.length]!
    const day = new Date(Date.UTC(2020, 5, 20, 9 + (index % 10), (index * 13) % 60))
    day.setUTCDate(day.getUTCDate() - index * 3)
    return {
      id: `review-${index + 5}`,
      ...person,
      rating,
      comment: comments[index % comments.length]!,
      createdAt: day.toISOString().slice(0, 19),
      helpfulCount: (index * 7) % 40,
      mediaCount: index % 5 === 0 ? 1 : 0,
      topics: [REVIEW_TOPICS[index % REVIEW_TOPICS.length]!],
    }
  })
}

export const demoContent: DemoContent = {
  soldCount: 1238,
  related: products,
  popular: products,
  reviews: [...designReviews, ...generatedReviews()],
  helpfulVotes: ['review-1'],
}
