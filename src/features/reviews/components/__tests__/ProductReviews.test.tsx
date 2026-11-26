import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { demoContent } from '@/mocks/demoContent'
import { renderWithProviders } from '@/test/utils'
import { ProductReviews } from '../ProductReviews'

const { reviews, helpfulVotes } = demoContent

function renderReviews(list = reviews) {
  return renderWithProviders(<ProductReviews reviews={list} initialHelpfulVotes={helpfulVotes} />)
}

const shownReviews = () =>
  within(screen.getByRole('list', { name: 'Reviews' })).getAllByRole('article')

describe('ProductReviews', () => {
  it('summarises the reviews and shows the first page of four', () => {
    renderReviews()
    expect(screen.getByText('from 76 reviews')).toBeInTheDocument()
    expect(screen.getByText('4.8')).toBeInTheDocument()
    const breakdown = screen.getByRole('list', { name: 'Rating breakdown' })
    expect(within(breakdown).getByText('5 stars: 64 reviews')).toBeInTheDocument()
    expect(within(breakdown).getByText('1 star: 0 reviews')).toBeInTheDocument()

    expect(shownReviews()).toHaveLength(4)
    expect(screen.getByText('July 2, 2020 03:29 PM')).toBeInTheDocument()
    const pager = screen.getByRole('navigation', { name: 'Review pages' })
    expect(
      within(pager)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['1', '2', '19', ''])
    expect(within(pager).getByRole('button', { name: 'Page 1' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('pages through the reviews', async () => {
    const { user } = renderReviews()
    const first = shownReviews()[0]!.textContent
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
    expect(shownReviews()[0]!.textContent).not.toBe(first)
    await user.click(screen.getByRole('button', { name: 'Page 19' }))
    expect(shownReviews()).toHaveLength(4)
    expect(screen.queryByRole('button', { name: 'Next page' })).not.toBeInTheDocument()
  })

  it('filters by rating and tab, and resets to page 1', async () => {
    const { user } = renderReviews()
    await user.click(screen.getByRole('button', { name: 'Page 2' }))

    // Desktop sidebar (the mobile sheet renders the same panel).
    await user.click(screen.getByRole('checkbox', { name: '3 stars' }))
    expect(shownReviews()).toHaveLength(2)
    expect(screen.queryByRole('navigation', { name: 'Review pages' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: '3 stars' }))
    await user.click(screen.getByRole('button', { name: 'With Photo & Video' }))
    expect(screen.getByRole('button', { name: 'With Photo & Video' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')
    expect(shownReviews().length).toBeGreaterThan(0)
  })

  it('offers to clear filters that match nothing', async () => {
    const { user } = renderReviews()
    await user.click(screen.getByRole('checkbox', { name: '1 star' }))
    expect(screen.getByText('No reviews match these filters')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(shownReviews()).toHaveLength(4)
  })

  it('collapses a filter group', async () => {
    const { user } = renderReviews()
    const toggle = screen.getByRole('button', { name: 'Rating' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('checkbox', { name: '5 stars' })).not.toBeInTheDocument()
  })

  it('records helpful votes, one per review', async () => {
    const { user } = renderReviews()
    const [first, second] = shownReviews()
    // The shopper's earlier vote is shown (127 + 1).
    const liked = within(first!).getByRole('button', { name: 'Helpful (128)' })
    expect(liked).toHaveAttribute('aria-pressed', 'true')
    await user.click(liked)
    expect(within(first!).getByRole('button', { name: 'Helpful (127)' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    await user.click(within(second!).getByRole('button', { name: 'Helpful (82)' }))
    expect(within(second!).getByRole('button', { name: 'Helpful (83)' })).toBeInTheDocument()
    // Switching to "not helpful" takes the helpful vote back.
    await user.click(within(second!).getByRole('button', { name: 'Not helpful' }))
    expect(within(second!).getByRole('button', { name: 'Helpful (82)' })).toBeInTheDocument()
    expect(within(second!).getByRole('button', { name: 'Not helpful' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('opens the filter sheet on mobile', async () => {
    const { user } = renderReviews()
    await user.click(screen.getByRole('button', { name: 'Filter reviews' }))
    const sheet = await screen.findByRole('dialog', { name: 'Reviews Filter' })
    await user.click(within(sheet).getByRole('checkbox', { name: '4 stars' }))
    expect(within(sheet).getByRole('button', { name: 'Show 9 reviews' })).toBeInTheDocument()
    await user.click(within(sheet).getByRole('button', { name: 'Show 9 reviews' }))
    expect(screen.getByRole('button', { name: 'Filter reviews (1 active)' })).toBeInTheDocument()
  })

  it('shows an empty state without reviews', () => {
    renderReviews([])
    expect(screen.getByText('No reviews yet')).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  describe('shareable URL', () => {
    it('opens with the filters and page from the URL', () => {
      window.history.replaceState(
        null,
        '',
        '/?review_rating=5&review_tab=description&review_page=2',
      )
      renderReviews()
      expect(screen.getByRole('checkbox', { name: '5 stars' })).toBeChecked()
      expect(screen.getByRole('button', { name: 'With Description' })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
    })

    it('writes the filters and page to the URL, keeping other params', async () => {
      window.history.replaceState(null, '', '/?demo=on#top')
      const { user } = renderReviews()
      await user.click(screen.getByRole('checkbox', { name: '4 stars' }))
      await user.click(screen.getByRole('checkbox', { name: '5 stars' }))
      await user.click(screen.getByRole('checkbox', { name: 'Shipment' }))
      await user.click(screen.getByRole('button', { name: 'Page 2' }))
      expect(window.location.search).toBe(
        '?demo=on&review_rating=4,5&review_topic=Shipment&review_page=2',
      )
      expect(window.location.hash).toBe('#top')

      // Back to the defaults: the review params are removed, not left empty.
      await user.click(screen.getByRole('checkbox', { name: '4 stars' }))
      await user.click(screen.getByRole('checkbox', { name: '5 stars' }))
      await user.click(screen.getByRole('checkbox', { name: 'Shipment' }))
      expect(window.location.search).toBe('?demo=on')
    })

    it("doesn't touch the URL while there are no reviews yet", () => {
      window.history.replaceState(null, '', '/?review_page=3')
      renderReviews([])
      expect(window.location.search).toBe('?review_page=3')
    })
  })
})
