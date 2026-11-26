import { describe, expect, it } from 'vitest'
import { NO_FILTERS } from '../reviews'
import { hasReviewParams, parseReviewParams, writeReviewParams } from '../reviewsUrl'

describe('review URL params', () => {
  it('reads filters and page', () => {
    expect(
      parseReviewParams(
        '?review_tab=media&review_rating=5,3&review_topic=Shipment,Product%20Price&review_page=4',
      ),
    ).toEqual({
      filters: { tab: 'media', ratings: [5, 3], topics: ['Shipment', 'Product Price'] },
      page: 4,
    })
  })

  it('falls back to the defaults for missing, unknown or malformed values', () => {
    expect(parseReviewParams('')).toEqual({ filters: NO_FILTERS, page: 1 })
    expect(
      parseReviewParams('?review_tab=x&review_rating=9,abc,4,4&review_topic=Nope&review_page=-2'),
    ).toEqual({ filters: { tab: 'all', ratings: [4], topics: [] }, page: 1 })
    expect(parseReviewParams('?review_page=1.5').page).toBe(1)
  })

  it('writes only what differs from the defaults and keeps other params', () => {
    expect(writeReviewParams('?demo=off', { filters: NO_FILTERS, page: 1 })).toBe('?demo=off')
    expect(writeReviewParams('', { filters: NO_FILTERS, page: 1 })).toBe('')
    expect(
      writeReviewParams('?review_page=3&utm_source=x', {
        filters: { tab: 'description', ratings: [5], topics: ['Seller Services'] },
        page: 1,
      }),
    ).toBe('?utm_source=x&review_tab=description&review_rating=5&review_topic=Seller+Services')
    expect(
      writeReviewParams('', {
        filters: { tab: 'all', ratings: [5, 4], topics: ['Shipment', 'Product Price'] },
        page: 1,
      }),
    ).toBe('?review_rating=5,4&review_topic=Shipment,Product+Price')
  })

  it('round-trips', () => {
    const state = {
      filters: { tab: 'media' as const, ratings: [4, 2] as const, topics: ['Shipment'] },
      page: 3,
    }
    expect(parseReviewParams(writeReviewParams('', state))).toEqual({
      ...state,
      filters: { ...state.filters, ratings: [4, 2] },
    })
  })

  it('detects a filtered link', () => {
    expect(hasReviewParams('?demo=off')).toBe(false)
    expect(hasReviewParams('?review_rating=5')).toBe(true)
  })
})
