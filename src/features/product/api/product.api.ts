import { env } from '@/config/env'
import { ApiError, getJson } from '@/shared/api/http'
import type { Product } from '../model/types'
import { mapProduct } from './product.mapper'
import { productDtoSchema } from './product.schema'

export function productUrl(slug: string): string {
  const path = `${env.apiBaseUrl}/products/slug/${encodeURIComponent(env.storeSlug)}/${encodeURIComponent(slug)}`
  return `${path}?join=reviews`
}

export async function fetchProduct(slug: string, signal?: AbortSignal): Promise<Product> {
  const json = await getJson(productUrl(slug), signal ? { signal } : {})
  const parsed = productDtoSchema.safeParse(json)
  if (!parsed.success) {
    if (import.meta.env.DEV) console.error('[product] unexpected API shape', parsed.error.issues)
    throw new ApiError('parse', 'The product data is in an unexpected format.')
  }
  return mapProduct(parsed.data)
}
