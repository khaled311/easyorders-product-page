import { describe, expect, it } from 'vitest'
import { fixtureProduct } from '@/test/utils'
import { priceRange, resolveDisplayPrice, resolvePrice } from '../pricing'
import type { Variant } from '../types'

const variant = (overrides: Partial<Variant> = {}): Variant => ({
  id: 'v',
  price: 190,
  salePrice: null,
  stock: 0,
  options: {},
  ...overrides,
})

describe('resolvePrice', () => {
  const product = { price: 190, salePrice: 160 }

  it('uses the product sale price for a product without variants', () => {
    expect(resolvePrice(product)).toEqual({ current: 160, compareAt: 190, discountPercent: 16 })
  })

  it('prices a variant by its own fields only — real API case, matches the live storefront', () => {
    // Variants are 190 with sale_price 0; the EasyOrders store shows "190 EGP", no discount.
    expect(resolvePrice(product, variant())).toEqual({
      current: 190,
      compareAt: null,
      discountPercent: null,
    })
  })

  it("uses a variant's own sale price", () => {
    expect(resolvePrice(product, variant({ salePrice: 150 }))).toEqual({
      current: 150,
      compareAt: 190,
      discountPercent: 21,
    })
  })

  it('ignores a "sale" that is not cheaper', () => {
    expect(resolvePrice({ price: 100, salePrice: 120 })).toEqual({
      current: 100,
      compareAt: null,
      discountPercent: null,
    })
  })
})

describe('resolveDisplayPrice (incomplete selection)', () => {
  it('shows the shared variant price before a size is chosen, so it never jumps', () => {
    const product = fixtureProduct()
    expect(resolveDisplayPrice(product, { color: 'brown' }, null)).toEqual({
      current: 190,
      compareAt: null,
      discountPercent: null,
    })
  })

  it('shows "From" the lowest price when the remaining variants differ', () => {
    const product = {
      price: 100,
      salePrice: null,
      variants: [
        variant({ id: 'a', price: 120, options: { size: 'S' } }),
        variant({ id: 'b', price: 90, options: { size: 'L' } }),
      ],
    }
    expect(resolveDisplayPrice(product, {}, null)).toMatchObject({ current: 90, isFrom: true })
  })
})

describe('priceRange', () => {
  it('is a single price for the real product', () => {
    expect(priceRange(fixtureProduct())).toEqual({ min: 190, max: 190 })
  })
})
