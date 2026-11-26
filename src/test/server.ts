import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import fixture from './fixtures/product.json'

export const productFixture = fixture

/** Matches the product endpoint regardless of base URL. */
export const PRODUCT_ENDPOINT = '*/products/slug/:store/:slug'

export const handlers = [
  http.get(PRODUCT_ENDPOINT, ({ params }) =>
    params.slug === fixture.slug
      ? HttpResponse.json(fixture)
      : HttpResponse.json({ message: 'not found' }, { status: 404 }),
  ),
]

export const server = setupServer(...handlers)
