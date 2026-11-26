import { describe, expect, it } from 'vitest'
import { pageItems } from '../pagination'

describe('pageItems', () => {
  it('matches the design on page 1 of 19', () => {
    expect(pageItems(1, 19)).toEqual([1, 2, 'gap', 19])
  })

  it('shows the neighbours of the current page', () => {
    expect(pageItems(10, 19)).toEqual([1, 'gap', 9, 10, 11, 'gap', 19])
    expect(pageItems(19, 19)).toEqual([1, 'gap', 18, 19])
  })

  it('fills a single skipped page instead of showing "…"', () => {
    expect(pageItems(4, 19)).toEqual([1, 2, 3, 4, 5, 'gap', 19])
  })

  it('handles small page counts', () => {
    expect(pageItems(1, 0)).toEqual([])
    expect(pageItems(1, 1)).toEqual([1])
    expect(pageItems(2, 3)).toEqual([1, 2, 3])
  })
})
