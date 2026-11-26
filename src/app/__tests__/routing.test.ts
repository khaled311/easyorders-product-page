import { describe, expect, it } from 'vitest'
import { env } from '@/config/env'
import { getProductSlug } from '../routing'

describe('getProductSlug', () => {
  it('reads the slug from /products/:slug', () => {
    expect(getProductSlug('/products/Sneakers12')).toBe('Sneakers12')
    expect(getProductSlug('/products/Sneakers12/')).toBe('Sneakers12')
    expect(getProductSlug('/products/red%20shoes')).toBe('red shoes')
  })

  it('falls back to the default product for any other path', () => {
    for (const path of ['/', '/products', '/products/', '/products/a/b', '/other']) {
      expect(getProductSlug(path)).toBe(env.defaultProductSlug)
    }
  })
})
