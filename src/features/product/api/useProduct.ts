import { queryOptions, useQuery } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/http'
import { fetchProduct } from './product.api'

export const productKeys = {
  all: ['product'] as const,
  detail: (slug: string) => [...productKeys.all, slug] as const,
}

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: productKeys.detail(slug),
    queryFn: ({ signal }) => fetchProduct(slug, signal),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    // Retry transient failures with backoff; a 404 or a bad payload won't fix itself.
    retry: (failureCount, error) =>
      failureCount < 2 && (!(error instanceof ApiError) || error.isRetryable),
  })

export function useProduct(slug: string) {
  return useQuery(productQuery(slug))
}
