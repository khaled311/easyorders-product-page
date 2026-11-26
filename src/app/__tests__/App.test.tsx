import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import App from '@/app/App'
import { CART_STORAGE_KEY, lineKey, useCartStore } from '@/features/cart/store/cartStore'
import { PRODUCT_ENDPOINT, productFixture, server } from '@/test/server'
import { renderWithProviders } from '@/test/utils'

/**
 * Integration: the real app (stores, query layer, schema, mapper, components) against a mocked
 * network that serves the real API payload.
 */
async function renderLoaded() {
  const utils = renderWithProviders(<App slug="Sneakers12" />)
  await screen.findByRole('heading', { level: 1, name: productFixture.name })
  return utils
}

describe('product page', () => {
  it('shows a skeleton, then the product with its variant price and stock status', async () => {
    renderWithProviders(<App slug="Sneakers12" />)
    expect(screen.getByLabelText('Loading product')).toBeInTheDocument()
    await screen.findByRole('heading', { level: 1, name: productFixture.name })

    // Same as the EasyOrders storefront: variants are 190 with no sale of their own.
    const price = screen.getByTestId('product-price')
    expect(price).toHaveTextContent('EGP 190.00')
    expect(price).not.toHaveTextContent('EGP 160.00')
    expect(screen.getByTestId('stock-status')).toHaveTextContent('In stock')
    expect(screen.getByTestId('product-categories')).toHaveTextContent(
      'Mules · women heels · Moc Toe Boots',
    )
    expect(screen.getByRole('radio', { name: 'Brown' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('No reviews yet')).toBeInTheDocument()
  })

  it('saves the product to the wishlist and shows the count in the header', async () => {
    const { user } = await renderLoaded()
    const header = screen.getByRole('navigation', { name: 'Main' })
    expect(within(header).getByRole('button', { name: 'Wishlist, 0 items' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add to wishlist' }))
    expect(screen.getByRole('button', { name: 'Remove from wishlist' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(header).getByRole('button', { name: 'Wishlist, 1 item' })).toBeInTheDocument()
    expect(within(header).getByTestId('wishlist-count')).toHaveTextContent('1')
    expect(await screen.findByText('Saved to your wishlist.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove from wishlist' }))
    expect(within(header).queryByTestId('wishlist-count')).not.toBeInTheDocument()
  })

  it('answers clicks on header controls the task does not cover', async () => {
    const { user } = await renderLoaded()
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('button', { name: 'Categories' })).not.toHaveAttribute(
      'aria-haspopup',
    )
    await user.click(within(nav).getByRole('button', { name: 'Search' }))
    expect(
      await screen.findByText('Search isn’t part of this product page demo.'),
    ).toBeInTheDocument()
  })

  it('sanitizes the merchant description', async () => {
    await renderLoaded()
    const description = screen.getByRole('heading', { name: 'Description:' }).parentElement!
    expect(description.innerHTML).not.toContain('style=')
    expect(within(description).getByRole('link')).toHaveAttribute(
      'rel',
      'noopener noreferrer nofollow',
    )
  })

  it('validates the selection before adding to cart', async () => {
    const { user } = await renderLoaded()
    await user.click(screen.getByRole('button', { name: 'Add To Cart' }))

    expect(await screen.findByText('Please select a size.')).toBeInTheDocument()
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '38' })).toHaveFocus()
  })

  it('switches the gallery image when a color is chosen', async () => {
    const { user } = await renderLoaded()
    await user.click(screen.getByRole('radio', { name: 'Black' }))
    expect(screen.getByRole('button', { name: 'Show image 4' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('adds to cart, updates the badge, and manages items in the drawer', async () => {
    const { user } = await renderLoaded()

    await user.click(screen.getByRole('radio', { name: '40' }))
    await user.click(screen.getByRole('button', { name: 'Increase quantity' }))
    await user.click(screen.getByRole('button', { name: 'Add To Cart' }))

    expect(screen.getByTestId('cart-count')).toHaveTextContent('2')
    expect(await screen.findByText('Added to cart (2).')).toBeInTheDocument()

    // The button confirms briefly ("Added"), then the same variant again merges into one line.
    await user.click(screen.getByRole('button', { name: /^(add to cart|added)$/i }))
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3')

    await user.click(screen.getByTestId('cart-button'))
    const drawer = await screen.findByRole('dialog')
    const lines = within(drawer).getAllByTestId('cart-line')
    expect(lines).toHaveLength(1)
    expect(lines[0]).toHaveTextContent('Color: Brown · Size: 40')
    expect(within(drawer).getByTestId('cart-subtotal')).toHaveTextContent('EGP 570.00')
    expect(within(drawer).queryByText('You save')).not.toBeInTheDocument()

    await user.click(within(drawer).getByRole('button', { name: /decrease quantity/i }))
    expect(within(drawer).getByTestId('cart-subtotal')).toHaveTextContent('EGP 380.00')

    // Persisted for the next visit.
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}')
    expect(stored.state.lines[0].quantity).toBe(2)

    await user.click(within(drawer).getByRole('button', { name: /remove .* from cart/i }))
    expect(within(drawer).getByTestId('empty-cart')).toHaveTextContent('Your cart is empty')
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument()

    // Undo from the toast restores the line.
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(within(drawer).getAllByTestId('cart-line')).toHaveLength(1)
  })

  it('opens a full-screen viewer on click, with keyboard navigation and click-to-zoom', async () => {
    const { user } = await renderLoaded()
    await user.click(screen.getByTestId('gallery-main'))

    const viewer = await screen.findByRole('dialog', { name: 'Product image viewer' })
    expect(within(viewer).getByText('3 / 5')).toBeInTheDocument() // brown is preselected
    // Focus is inside the viewer right away, so the keyboard works without clicking first.
    await waitFor(() =>
      expect(within(viewer).getByRole('button', { name: 'Zoom in' })).toHaveFocus(),
    )

    const stage = within(viewer).getByRole('button', { name: 'Zoom in' })
    await user.click(stage)
    expect(within(viewer).getByRole('button', { name: 'Zoom out' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.keyboard('{ArrowRight}')
    expect(within(viewer).getByText('4 / 5')).toBeInTheDocument()
    // Navigating resets the zoom, and the page follows: the black photo selects black.
    expect(within(viewer).getByRole('button', { name: 'Zoom in' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Black', hidden: true })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it("puts the selected color's photo in the cart, whatever image is on screen", async () => {
    const { user } = await renderLoaded()
    await user.click(screen.getByRole('radio', { name: 'Black' }))
    await user.click(screen.getByRole('button', { name: 'Show image 1' })) // generic product photo
    await user.click(screen.getByRole('radio', { name: '42' }))
    await user.click(screen.getByRole('button', { name: 'Add To Cart' }))

    const black = productFixture.variations[0]?.props.find((prop) => prop.name === 'black')
    const blackPhoto = black && 'value' in black ? black.value : undefined
    expect(blackPhoto).toMatch(/^https:/)
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}')
    expect(stored.state.lines[0].image).toBe(blackPhoto)
  })

  it('re-prices a cart saved with an old price when the product loads', async () => {
    const variant = productFixture.variants[0]!
    useCartStore.setState({
      lines: [
        {
          key: lineKey(productFixture.id, variant.id),
          productId: productFixture.id,
          variantId: variant.id,
          slug: productFixture.slug,
          name: productFixture.name,
          image: null,
          options: [],
          unitPrice: 160,
          compareAtPrice: 190,
          quantity: 2,
          maxQuantity: 10,
        },
      ],
    })
    const { user } = await renderLoaded()
    expect(
      await screen.findByText('Prices in your cart were updated to the current prices.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /open cart/i }))
    const drawer = await screen.findByRole('dialog')
    expect(within(drawer).getByTestId('cart-line-total')).toHaveTextContent('380')
    expect(within(drawer).getByTestId('cart-line-unit-price')).toHaveTextContent('190.00 each')
    expect(within(drawer).queryByText(/^Was/)).not.toBeInTheDocument()
    expect(within(drawer).queryByText('You save')).not.toBeInTheDocument()
    expect(within(drawer).getByTestId('cart-subtotal')).toHaveTextContent('380')
  })

  it('"Checkout Now" on a full line opens the cart without adding or showing an error', async () => {
    const { user } = await renderLoaded()
    await user.click(screen.getByRole('radio', { name: '42' }))
    const quantity = screen.getByRole('spinbutton', { name: 'quantity' })
    await user.tripleClick(quantity)
    await user.keyboard('10')
    expect(quantity).toHaveValue(10)
    await user.click(screen.getByRole('button', { name: 'Add To Cart' }))
    expect(screen.getByRole('button', { name: /open cart, 10 items/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Checkout Now' }))
    const drawer = await screen.findByRole('dialog')
    expect(within(drawer).getByRole('spinbutton', { name: /quantity of/i })).toHaveValue(10)
    expect(screen.getByText('This item is already in your cart (limit 10).')).toBeInTheDocument()
    expect(screen.queryByText(/You already have the maximum/)).not.toBeInTheDocument()
  })

  it('does not open the cart when the selection is incomplete', async () => {
    const { user } = await renderLoaded()
    await user.click(screen.getByRole('button', { name: 'Checkout Now' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('opens the cart straight away from "Checkout Now"', async () => {
    const { user } = await renderLoaded()
    await user.click(screen.getByRole('radio', { name: '42' }))
    await user.click(screen.getByRole('button', { name: 'Checkout Now' }))
    const drawer = await screen.findByRole('dialog')
    expect(within(drawer).getAllByTestId('cart-line')).toHaveLength(1)
  })

  it('shows an error with retry when the request fails, then recovers', async () => {
    let calls = 0
    server.use(
      http.get(PRODUCT_ENDPOINT, () => {
        calls += 1
        // Initial attempt + 2 automatic retries fail; the manual retry succeeds.
        return calls <= 3
          ? HttpResponse.json({ message: 'boom' }, { status: 500 })
          : HttpResponse.json(productFixture)
      }),
    )
    const { user } = renderWithProviders(<App slug="Sneakers12" />)
    expect(await screen.findByText("Couldn't load the product")).toBeInTheDocument()
    expect(calls).toBe(3) // 5xx is retried automatically before giving up
    await user.click(screen.getByRole('button', { name: /try again/i }))
    await screen.findByRole('heading', { level: 1, name: productFixture.name })
  })

  it('shows a not-found state for unknown products', async () => {
    renderWithProviders(<App slug="does-not-exist" />)
    expect(await screen.findByText('Product not found')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /try again/i })).not.toBeInTheDocument()
  })

  it('rejects an unexpected payload shape instead of rendering garbage', async () => {
    server.use(http.get(PRODUCT_ENDPOINT, () => HttpResponse.json({ unexpected: true })))
    renderWithProviders(<App slug="Sneakers12" />)
    await waitFor(() =>
      expect(screen.getByText('The product data is in an unexpected format.')).toBeInTheDocument(),
    )
  })
})
