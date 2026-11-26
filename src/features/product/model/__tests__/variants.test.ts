import { describe, expect, it } from 'vitest'
import { fixtureProduct } from '@/test/utils'
import type { Product, Variant } from '../types'
import {
  findVariant,
  initialSelection,
  isOptionAvailable,
  isSelectionComplete,
  MAX_QUANTITY_PER_LINE,
  maxQuantityFor,
  missingVariations,
  selectOption,
} from '../variants'

/** Small hand-made catalogue where stock matters: black has no size 42. */
function trackedProduct(): Product {
  const variant = (id: string, color: string, size: string, stock: number): Variant => ({
    id,
    price: 100,
    salePrice: null,
    stock,
    options: { color, size },
  })
  return fixtureProduct({
    trackStock: true,
    allowOutOfStockOrders: false,
    variants: [
      variant('b-38', 'brown', '38', 3),
      variant('b-40', 'brown', '40', 0),
      variant('b-42', 'brown', '42', 7),
      variant('k-38', 'black', '38', 2),
      variant('k-40', 'black', '40', 1),
      variant('k-42', 'black', '42', 0),
      variant('g-38', 'biege', '38', 0),
      variant('g-40', 'biege', '40', 0),
      variant('g-42', 'biege', '42', 0),
    ],
  })
}

describe('variant resolution', () => {
  it('finds the variant for a complete selection only', () => {
    const product = fixtureProduct()
    expect(findVariant(product, { color: 'black' })).toBeNull()
    expect(findVariant(product, { color: 'black', size: '40' })?.id).toBe(
      'ca3a00ba-33f5-4324-8400-f4689948e51a',
    )
  })

  it('reports completeness and what is missing', () => {
    const product = fixtureProduct()
    expect(isSelectionComplete(product, { color: 'brown' })).toBe(false)
    expect(missingVariations(product, { color: 'brown' }).map((v) => v.name)).toEqual(['size'])
    expect(isSelectionComplete(product, { color: 'brown', size: '38' })).toBe(true)
  })
})

describe('availability', () => {
  it('treats everything as available when stock is not tracked (real API data)', () => {
    const product = fixtureProduct()
    expect(product.trackStock).toBe(false)
    expect(isOptionAvailable(product, {}, 'size', '42')).toBe(true)
    expect(isOptionAvailable(product, { color: 'biege' }, 'size', '38')).toBe(true)
  })

  it('disables combinations without stock when stock is tracked', () => {
    const product = trackedProduct()
    expect(isOptionAvailable(product, { color: 'brown' }, 'size', '40')).toBe(false)
    expect(isOptionAvailable(product, { color: 'brown' }, 'size', '42')).toBe(true)
    expect(isOptionAvailable(product, { size: '42' }, 'color', 'black')).toBe(false)
    // An option with no stock in any combination is unavailable even with nothing chosen.
    expect(isOptionAvailable(product, {}, 'color', 'biege')).toBe(false)
  })

  it('clears a choice that becomes impossible after another change', () => {
    const product = trackedProduct()
    const next = selectOption(product, { color: 'brown', size: '42' }, 'color', 'black')
    expect(next).toEqual({ color: 'black', size: undefined })
  })

  it('keeps compatible choices', () => {
    const product = trackedProduct()
    expect(selectOption(product, { color: 'brown', size: '38' }, 'color', 'black')).toEqual({
      color: 'black',
      size: '38',
    })
  })

  it('preselects the first purchasable visual option but never the size', () => {
    expect(initialSelection(fixtureProduct())).toEqual({ color: 'brown' })
    const product = trackedProduct()
    product.variants = product.variants.map((variant) =>
      variant.options.color === 'brown' ? { ...variant, stock: 0 } : variant,
    )
    expect(initialSelection(product)).toEqual({ color: 'black' })
  })
})

describe('back-orders (disable_orders_for_no_stock: false)', () => {
  it('keeps out-of-stock variants purchasable when the merchant allows it', () => {
    const product = { ...trackedProduct(), allowOutOfStockOrders: true }
    expect(isOptionAvailable(product, { color: 'brown' }, 'size', '40')).toBe(true)
    expect(maxQuantityFor(product, product.variants[1] ?? null)).toBe(MAX_QUANTITY_PER_LINE)
  })
})

describe('maxQuantityFor', () => {
  it('uses the per-line cap when stock is not tracked', () => {
    expect(maxQuantityFor(fixtureProduct(), null)).toBe(MAX_QUANTITY_PER_LINE)
  })

  it('uses variant stock (capped) when stock is tracked', () => {
    const product = trackedProduct()
    expect(maxQuantityFor(product, product.variants[0] ?? null)).toBe(3)
    expect(maxQuantityFor(product, { ...product.variants[0]!, stock: 50 })).toBe(
      MAX_QUANTITY_PER_LINE,
    )
    expect(maxQuantityFor(product, product.variants[1] ?? null)).toBe(0)
  })
})
