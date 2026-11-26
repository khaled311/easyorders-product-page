import { describe, expect, it } from 'vitest'
import { fixtureProduct } from '@/test/utils'
import { liveLineData } from '../cartPricing'
import type { Variant } from '../types'

const variant = (id: string, overrides: Partial<Variant> = {}): Variant => ({
  id,
  price: 190,
  salePrice: null,
  stock: 0,
  options: { color: 'brown', size: '42' },
  ...overrides,
})

describe('liveLineData', () => {
  it("prices a variant line by the variant, never by the product's own sale", () => {
    const product = fixtureProduct({ price: 190, salePrice: 160, variants: [variant('v1')] })
    expect(liveLineData(product, 'v1')).toMatchObject({ unitPrice: 190, compareAtPrice: null })
  })

  it("keeps a variant's own sale", () => {
    const product = fixtureProduct({ variants: [variant('v1', { salePrice: 150 })] })
    expect(liveLineData(product, 'v1')).toMatchObject({ unitPrice: 150, compareAtPrice: 190 })
  })

  it('returns null for a variant that is gone or sold out, or a base line once variants exist', () => {
    const product = fixtureProduct({
      trackStock: true,
      allowOutOfStockOrders: false,
      variants: [variant('v1', { stock: 0 })],
    })
    expect(liveLineData(product, 'missing')).toBeNull()
    expect(liveLineData(product, 'v1')).toBeNull()
    expect(liveLineData(product, null)).toBeNull()
  })

  it('prices a base line by the product when it has no variants', () => {
    const product = fixtureProduct({ price: 190, salePrice: 160, variants: [], variations: [] })
    expect(liveLineData(product, null)).toMatchObject({ unitPrice: 160, compareAtPrice: 190 })
  })
})
