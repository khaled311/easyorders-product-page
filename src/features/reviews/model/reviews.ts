import type { Review } from '@/features/product/model/types'

export const RATING_LEVELS = [5, 4, 3, 2, 1] as const
export type RatingLevel = (typeof RATING_LEVELS)[number]

export const REVIEW_TOPICS = [
  'Product Quality',
  'Seller Services',
  'Product Price',
  'Shipment',
  'Match with Description',
] as const

export const REVIEW_TABS = [
  { id: 'all', label: 'All Reviews' },
  { id: 'media', label: 'With Photo & Video' },
  { id: 'description', label: 'With Description' },
] as const
export type ReviewTab = (typeof REVIEW_TABS)[number]['id']

export interface ReviewFilters {
  tab: ReviewTab
  /** Empty means "any rating". */
  ratings: readonly RatingLevel[]
  /** Empty means "any topic". */
  topics: readonly string[]
}

export const NO_FILTERS: ReviewFilters = { tab: 'all', ratings: [], topics: [] }

export interface ReviewSummary {
  average: number
  total: number
  /** Count per star level, 5 → 1. */
  distribution: Record<RatingLevel, number>
}

/** A review's star level: 4.6 counts as 5, 0 or less as 1. */
export function ratingLevel(rating: number): RatingLevel {
  return Math.min(5, Math.max(1, Math.round(rating))) as RatingLevel
}

export function summarizeReviews(reviews: readonly Review[]): ReviewSummary {
  const distribution: Record<RatingLevel, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  let sum = 0
  for (const review of reviews) {
    distribution[ratingLevel(review.rating)] += 1
    sum += review.rating
  }
  return {
    average: reviews.length ? sum / reviews.length : 0,
    total: reviews.length,
    distribution,
  }
}

export function filterReviews(reviews: readonly Review[], filters: ReviewFilters): Review[] {
  return reviews.filter((review) => {
    if (filters.tab === 'media' && !review.mediaCount) return false
    if (filters.tab === 'description' && review.comment.trim() === '') return false
    if (filters.ratings.length > 0 && !filters.ratings.includes(ratingLevel(review.rating)))
      return false
    if (
      filters.topics.length > 0 &&
      !filters.topics.some((topic) => review.topics?.includes(topic))
    )
      return false
    return true
  })
}

export function countActiveFilters(filters: ReviewFilters): number {
  return filters.ratings.length + filters.topics.length
}

/** Toggles a value in a readonly list, keeping the original order of the rest. */
export function toggleValue<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

/** "1,250" → "1.25k" style count for the summary line. */
export function formatReviewCount(count: number, locale: string): string {
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 2 })
    .format(count)
    .toLowerCase()
}
