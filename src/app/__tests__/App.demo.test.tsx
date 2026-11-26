import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '@/app/App'
import { productFixture } from '@/test/server'
import { renderWithProviders } from '@/test/utils'

// The same app with VITE_DEMO_SECTIONS=true.
vi.mock('@/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/config/env')>()
  return { env: { ...actual.env, demoSections: true } }
})

describe('product page with demo sections', () => {
  it('adds Related Product, Popular this week and mock reviews around the real product', async () => {
    renderWithProviders(<App slug="Sneakers12" />)
    await screen.findByRole('heading', { level: 1, name: productFixture.name })

    const related = await screen.findByRole('region', { name: 'Related Product' })
    expect(within(related).getAllByRole('article')).toHaveLength(6)
    expect(within(related).getByText('Wide Leg Cropped Jeans, Denim')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Popular this week' })).toBeInTheDocument()

    const reviews = screen.getByRole('region', { name: 'Product Reviews' })
    expect(within(reviews).getByText('from 76 reviews')).toBeInTheDocument()
    expect(within(reviews).queryByText('No reviews yet')).not.toBeInTheDocument()

    // The price row picks up the average rating once reviews exist.
    // The price row follows the design: "1,238 Sold • ★ 4.8" (no "In stock" when there's plenty).
    const stats = screen.getByTestId('stock-status')
    expect(stats).toHaveTextContent('1,238 Sold')
    expect(stats).toHaveTextContent('Rated 4.8 out of 5')
    expect(stats).not.toHaveTextContent('In stock')

    // Sections follow the design's order.
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings.slice(-3)).toEqual(['Related Product', 'Product Reviews', 'Popular this week'])
  })
})
