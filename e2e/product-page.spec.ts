import { expect, test, type Locator, type Page } from '@playwright/test'
import fs from 'node:fs'

/**
 * Full user journey against the production build. The API is served from the recorded fixture
 * so the run is deterministic and works offline / in CI.
 */
const fixture = fs.readFileSync(
  new URL('../src/test/fixtures/product.json', import.meta.url),
  'utf8',
)
const product = JSON.parse(fixture) as { name: string }

async function mockApi(page: Page) {
  await page.route('**/api/v1/products/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: fixture }),
  )
}

test.beforeEach(async ({ page }) => {
  await mockApi(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible()
})

test('select a variant, add to cart, manage it, and keep it after reload', async ({ page }) => {
  // Validation first: size is required.
  await page.getByRole('button', { name: 'Add To Cart' }).click()
  await expect(page.getByText('Please select a size.')).toBeVisible()

  await page.getByRole('radio', { name: 'Black' }).click()
  await page.getByRole('radio', { name: '42' }).click()
  await page.getByRole('button', { name: 'Increase quantity' }).click()
  await page.getByRole('button', { name: 'Add To Cart' }).click()
  await expect(page.getByTestId('cart-count')).toHaveText('2')

  await page.getByTestId('cart-button').click()
  const drawer = page.getByRole('dialog')
  await expect(drawer.getByTestId('cart-line')).toContainText('Color: Black · Size: 42')
  await expect(drawer.getByTestId('cart-subtotal')).toHaveText('EGP 380.00')

  await drawer.getByRole('button', { name: /increase quantity/i }).click()
  await expect(drawer.getByTestId('cart-subtotal')).toHaveText('EGP 570.00')

  // Esc closes the drawer; the cart survives a reload.
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await page.reload()
  await expect(page.getByTestId('cart-count')).toHaveText('3')

  await page.getByTestId('cart-button').click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /remove .* from cart/i })
    .click()
  await expect(page.getByTestId('empty-cart')).toBeVisible()
})

test('gallery: thumbnails, arrows and keyboard navigation', async ({ page }) => {
  const thumb = (n: number) => page.getByRole('button', { name: `Show image ${n}` })
  await expect(thumb(3)).toHaveAttribute('aria-current', 'true') // brown is preselected
  await page.getByRole('button', { name: 'Next image' }).click()
  await expect(thumb(4)).toHaveAttribute('aria-current', 'true')
  await expect(page.getByRole('radio', { name: 'Black' })).toHaveAttribute('aria-checked', 'true')

  await thumb(1).click()
  await page.keyboard.press('ArrowLeft')
  await expect(thumb(5)).toHaveAttribute('aria-current', 'true')
})

test('click opens the full-screen viewer; click zooms; Esc closes', async ({ page }) => {
  await page.getByTestId('gallery-main').click()
  const viewer = page.getByRole('dialog', { name: 'Product image viewer' })
  // The dialog wrapper is zero-size (its panel is position: fixed), so assert on its content.
  await expect(viewer.getByText('3 / 5')).toBeVisible()

  // Keyboard works straight away (focus is placed inside the viewer on open).
  await page.keyboard.press('ArrowRight')
  await expect(viewer.getByText('4 / 5')).toBeVisible()

  await viewer.getByRole('button', { name: 'Zoom in' }).click()
  await expect(viewer.getByRole('button', { name: 'Zoom out' })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(viewer).toHaveCount(0)
})

/** The filter checkboxes are visually hidden behind a drawn box; click the label like a shopper. */
const ratingOption = (scope: Locator, name: string) =>
  scope.locator('label').filter({ has: scope.page().getByRole('checkbox', { name, exact: true }) })

test('mock sections: sold count, related products, and review filters with paging', async ({
  page,
  isMobile,
}) => {
  await expect(page.getByTestId('stock-status')).toContainText('1,238 Sold')
  await expect(
    page.getByRole('region', { name: 'Related Product' }).getByRole('article'),
  ).toHaveCount(isMobile ? 6 : 5)

  const reviews = page.getByRole('region', { name: 'Product Reviews' })
  await reviews.scrollIntoViewIfNeeded()
  await expect(reviews.getByText('from 76 reviews')).toBeVisible()
  await reviews.getByRole('button', { name: 'Next page' }).click()
  await expect(reviews.getByRole('button', { name: 'Page 2' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  if (isMobile) {
    await reviews.getByRole('button', { name: 'Filter reviews' }).click()
    const sheet = page.getByRole('dialog', { name: 'Reviews Filter' })
    await ratingOption(sheet, '3 stars').click()
    await sheet.getByRole('button', { name: 'Show 2 reviews' }).click()
  } else {
    await ratingOption(reviews, '3 stars').click()
  }
  await expect(reviews.getByRole('list', { name: 'Reviews' }).getByRole('article')).toHaveCount(2)
  await expect(reviews.getByRole('navigation', { name: 'Review pages' })).toHaveCount(0)

  // The filter is in the URL, so the link opens the same view.
  await expect(page).toHaveURL(/[?&]review_rating=3(&|$)/)
  await page.goto(page.url())
  await expect(reviews.getByRole('list', { name: 'Reviews' }).getByRole('article')).toHaveCount(2)
  await expect(reviews).toBeInViewport()
})
