import { QueryClient } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { AppProviders } from '@/app/AppProviders'
import { mapProduct } from '@/features/product/api/product.mapper'
import { productDtoSchema } from '@/features/product/api/product.schema'
import type { Product } from '@/features/product/model/types'
import fixture from './fixtures/product.json'

export function createTestQueryClient() {
  return new QueryClient({
    // Keep production retry rules (set per query) but without waiting between attempts.
    defaultOptions: { queries: { retry: false, retryDelay: 0, gcTime: Infinity } },
  })
}

export function renderWithProviders(ui: ReactElement, options?: RenderOptions) {
  const user = userEvent.setup()
  const client = createTestQueryClient()
  return {
    user,
    client,
    ...render(<AppProviders client={client}>{ui}</AppProviders>, options),
  }
}

/** The real API payload, run through the real schema + mapper. */
export function fixtureProduct(overrides: Partial<Product> = {}): Product {
  return { ...mapProduct(productDtoSchema.parse(fixture)), ...overrides }
}
