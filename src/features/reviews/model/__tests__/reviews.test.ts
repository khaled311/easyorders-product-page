import { describe, expect, it } from 'vitest'
import {
  countActiveFilters,
  filterReviews,
  formatReviewCount,
  NO_FILTERS,
  ratingLevel,
  summarizeReviews,
  toggleValue,
} from '../reviews'
import type { Review } from '@/features/product/model/types'

const review = (overrides: Partial<Review>): Review => ({
  id: overrides.id ?? 'r',
  author: 'A',
  rating: 5,
  comment: 'Nice',
  createdAt: '2020-07-02T15:29:00',
  ...overrides,
})

const reviews = [
  review({ id: 'a', rating: 5, mediaCount: 2, topics: ['Shipment'] }),
  review({ id: 'b', rating: 4, comment: '', topics: ['Product Price'] }),
  review({ id: 'c', rating: 4.6, topics: ['Shipment', 'Product Quality'] }),
  review({ id: 'd', rating: 1, comment: '  ' }),
]

const ids = (list: Review[]) => list.map((item) => item.id)

describe('ratingLevel', () => {
  it('rounds to a whole star and clamps to 1–5', () => {
    expect([4.6, 4.4, 0, 7, 1].map(ratingLevel)).toEqual([5, 4, 1, 5, 1])
  })
})

describe('summarizeReviews', () => {
  it('averages the raw ratings and counts each star level', () => {
    const summary = summarizeReviews(reviews)
    expect(summary.total).toBe(4)
    expect(summary.average).toBeCloseTo((5 + 4 + 4.6 + 1) / 4)
    expect(summary.distribution).toEqual({ 5: 2, 4: 1, 3: 0, 2: 0, 1: 1 })
  })

  it('handles no reviews', () => {
    expect(summarizeReviews([])).toEqual({
      average: 0,
      total: 0,
      distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    })
  })
})

describe('filterReviews', () => {
  it('returns everything without filters', () => {
    expect(ids(filterReviews(reviews, NO_FILTERS))).toEqual(['a', 'b', 'c', 'd'])
  })

  it('"With Photo & Video" keeps reviews with media', () => {
    expect(ids(filterReviews(reviews, { ...NO_FILTERS, tab: 'media' }))).toEqual(['a'])
  })

  it('"With Description" drops rating-only reviews, including blank text', () => {
    expect(ids(filterReviews(reviews, { ...NO_FILTERS, tab: 'description' }))).toEqual(['a', 'c'])
  })

  it('matches any selected star level, by rounded rating', () => {
    expect(ids(filterReviews(reviews, { ...NO_FILTERS, ratings: [5] }))).toEqual(['a', 'c'])
    expect(ids(filterReviews(reviews, { ...NO_FILTERS, ratings: [4, 1] }))).toEqual(['b', 'd'])
  })

  it('matches any selected topic, and combines with the other filters', () => {
    expect(ids(filterReviews(reviews, { ...NO_FILTERS, topics: ['Shipment'] }))).toEqual(['a', 'c'])
    expect(
      ids(filterReviews(reviews, { tab: 'media', ratings: [5], topics: ['Product Quality'] })),
    ).toEqual([])
  })
})

describe('helpers', () => {
  it('toggleValue adds and removes without mutating', () => {
    const list = [1, 2] as const
    expect(toggleValue(list, 3)).toEqual([1, 2, 3])
    expect(toggleValue(list, 1)).toEqual([2])
    expect(list).toEqual([1, 2])
  })

  it('counts active checkbox filters', () => {
    expect(countActiveFilters({ tab: 'media', ratings: [5, 4], topics: ['Shipment'] })).toBe(3)
  })

  it('formats large review counts compactly', () => {
    expect(formatReviewCount(76, 'en')).toBe('76')
    expect(formatReviewCount(1250, 'en')).toBe('1.25k')
  })
})
