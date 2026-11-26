import {
  NO_FILTERS,
  RATING_LEVELS,
  REVIEW_TABS,
  REVIEW_TOPICS,
  type RatingLevel,
  type ReviewFilters,
  type ReviewTab,
} from './reviews'

/**
 * The review filters and page live in the URL so a filtered view can be shared or bookmarked,
 * e.g. `?review_rating=5,4&review_topic=Shipment&review_tab=media&review_page=2`.
 * The keys are prefixed so they can't clash with other query params (`demo`, tracking params…).
 */
export const REVIEW_PARAMS = {
  tab: 'review_tab',
  ratings: 'review_rating',
  topics: 'review_topic',
  page: 'review_page',
} as const

export interface ReviewsUrlState {
  filters: ReviewFilters
  page: number
}

const LIST_SEPARATOR = ','

function readList(params: URLSearchParams, key: string): string[] {
  const raw = params.get(key)
  return raw ? raw.split(LIST_SEPARATOR).map((value) => value.trim()) : []
}

/** Reads the state from a query string. Unknown or malformed values are dropped, never thrown. */
export function parseReviewParams(search: string): ReviewsUrlState {
  const params = new URLSearchParams(search)

  const tabParam = params.get(REVIEW_PARAMS.tab)
  const tab: ReviewTab = REVIEW_TABS.find((item) => item.id === tabParam)?.id ?? NO_FILTERS.tab

  const ratings = [
    ...new Set(
      readList(params, REVIEW_PARAMS.ratings)
        .map(Number)
        .filter((value): value is RatingLevel => RATING_LEVELS.includes(value as RatingLevel)),
    ),
  ]

  const topics = [
    ...new Set(
      readList(params, REVIEW_PARAMS.topics).filter((value) =>
        (REVIEW_TOPICS as readonly string[]).includes(value),
      ),
    ),
  ]

  const page = Number(params.get(REVIEW_PARAMS.page))
  return {
    filters: { tab, ratings, topics },
    page: Number.isInteger(page) && page > 1 ? page : 1,
  }
}

/** Returns `search` with the review params set to `state`. Defaults are left out; other params are kept. */
export function writeReviewParams(search: string, { filters, page }: ReviewsUrlState): string {
  const params = new URLSearchParams(search)
  const set = (key: string, value: string | null) =>
    value ? params.set(key, value) : params.delete(key)

  set(REVIEW_PARAMS.tab, filters.tab === NO_FILTERS.tab ? null : filters.tab)
  set(REVIEW_PARAMS.ratings, filters.ratings.join(LIST_SEPARATOR))
  set(REVIEW_PARAMS.topics, filters.topics.join(LIST_SEPARATOR))
  set(REVIEW_PARAMS.page, page > 1 ? String(page) : null)

  // Commas are valid in a query string; leaving them unescaped keeps a shared link readable.
  const query = params.toString().replaceAll('%2C', ',')
  return query ? `?${query}` : ''
}

/** True when the query string has any review param, i.e. the link points at a filtered view. */
export function hasReviewParams(search: string): boolean {
  const params = new URLSearchParams(search)
  return Object.values(REVIEW_PARAMS).some((key) => params.has(key))
}
