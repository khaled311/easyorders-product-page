import { beforeEach, describe, expect, it } from 'vitest'
import type { NewCartLine } from '../../model/types'
import { CART_STORAGE_KEY, lineKey, migrateCart, sanitizeLines, useCartStore } from '../cartStore'
import { selectItemCount, selectSavings, selectSubtotal } from '../selectors'

const item = (overrides: Partial<NewCartLine> = {}): NewCartLine => ({
  productId: 'p1',
  variantId: 'v1',
  slug: 'sneakers',
  name: 'Sneakers',
  image: null,
  options: [{ label: 'Size', value: '40' }],
  unitPrice: 160,
  compareAtPrice: 190,
  maxQuantity: 5,
  ...overrides,
})

const cart = () => useCartStore.getState()

describe('cart store', () => {
  beforeEach(() => useCartStore.setState({ lines: [] }))

  it('adds a new line', () => {
    const result = cart().addItem(item(), 2)
    expect(result.status).toBe('added')
    expect(cart().lines).toHaveLength(1)
    expect(cart().lines[0]).toMatchObject({ key: lineKey('p1', 'v1'), quantity: 2 })
  })

  it('merges the same variant into one line and keeps different variants apart', () => {
    cart().addItem(item(), 1)
    cart().addItem(item(), 2)
    cart().addItem(item({ variantId: 'v2' }), 1)
    expect(cart().lines.map((line) => [line.variantId, line.quantity])).toEqual([
      ['v1', 3],
      ['v2', 1],
    ])
  })

  it('caps at maxQuantity and reports it', () => {
    cart().addItem(item(), 4)
    const result = cart().addItem(item(), 3)
    expect(result).toMatchObject({ status: 'capped', added: 1 })
    expect(cart().lines[0]?.quantity).toBe(5)
    expect(cart().addItem(item(), 1)).toEqual({ status: 'rejected', reason: 'max-reached' })
  })

  it('rejects invalid quantities and out-of-stock items', () => {
    expect(cart().addItem(item(), 0)).toMatchObject({
      status: 'rejected',
      reason: 'invalid-quantity',
    })
    expect(cart().addItem(item(), 1.5)).toMatchObject({ status: 'rejected' })
    expect(cart().addItem(item({ maxQuantity: 0 }))).toMatchObject({ reason: 'out-of-stock' })
    expect(cart().lines).toHaveLength(0)
  })

  it('sets, increments and decrements within bounds', () => {
    cart().addItem(item(), 2)
    const key = lineKey('p1', 'v1')
    cart().setQuantity(key, 99)
    expect(cart().lines[0]?.quantity).toBe(5)
    cart().increment(key)
    expect(cart().lines[0]?.quantity).toBe(5)
    cart().setQuantity(key, 1)
    cart().decrement(key)
    expect(cart().lines[0]?.quantity).toBe(1) // decrement never removes
    cart().setQuantity(key, 0)
    expect(cart().lines).toHaveLength(0) // explicit 0 removes
  })

  it('removes and clears', () => {
    cart().addItem(item())
    cart().addItem(item({ variantId: 'v2' }))
    cart().removeItem(lineKey('p1', 'v1'))
    expect(cart().lines.map((line) => line.variantId)).toEqual(['v2'])
    cart().clear()
    expect(cart().lines).toEqual([])
  })

  it('updates immutably (Immer) so subscribers see new references', () => {
    cart().addItem(item())
    const before = cart().lines
    cart().increment(lineKey('p1', 'v1'))
    expect(cart().lines).not.toBe(before)
    expect(before[0]?.quantity).toBe(1)
  })
})

describe('syncProductLines', () => {
  beforeEach(() => useCartStore.setState({ lines: [] }))

  const live = (overrides: Partial<NewCartLine> = {}) => ({
    name: 'Sneakers',
    slug: 'sneakers',
    unitPrice: 190,
    compareAtPrice: null,
    maxQuantity: 5,
    ...overrides,
  })

  it('re-prices stale lines of the loaded product and leaves other products alone', () => {
    cart().addItem(item(), 2) // stored at 160 "was" 190
    cart().addItem(item({ productId: 'p2', variantId: 'x' }), 1)
    const result = cart().syncProductLines('p1', () => live())
    expect(result.repriced).toHaveLength(1)
    expect(result.removed).toHaveLength(0)
    const [p1, p2] = cart().lines
    expect(p1).toMatchObject({ unitPrice: 190, compareAtPrice: null, quantity: 2 })
    expect(p2).toMatchObject({ unitPrice: 160, compareAtPrice: 190 })
    expect(selectSavings(cart())).toBe(30) // only the untouched p2 line still has a discount
  })

  it('removes lines that can no longer be bought and clamps to the new limit', () => {
    cart().addItem(item({ variantId: 'gone' }), 1)
    cart().addItem(item({ variantId: 'v1' }), 4)
    const result = cart().syncProductLines('p1', (variantId) =>
      variantId === 'gone' ? null : live({ unitPrice: 160, compareAtPrice: 190, maxQuantity: 2 }),
    )
    expect(result.removed.map((line) => line.variantId)).toEqual(['gone'])
    expect(result.repriced).toHaveLength(0)
    expect(cart().lines).toHaveLength(1)
    expect(cart().lines[0]).toMatchObject({ variantId: 'v1', quantity: 2, maxQuantity: 2 })
  })

  it('reports nothing when the cart is already current', () => {
    cart().addItem(item(), 1)
    const before = cart().lines
    const result = cart().syncProductLines('p1', () =>
      live({ unitPrice: 160, compareAtPrice: 190 }),
    )
    expect(result).toEqual({ removed: [], repriced: [] })
    expect(cart().lines[0]).toEqual(before[0])
  })
})

describe('compare-at prices', () => {
  beforeEach(() => useCartStore.setState({ lines: [] }))

  it('ignores a "was" price that is not above the price paid', () => {
    cart().addItem(item({ unitPrice: 190, compareAtPrice: 160 }), 1)
    expect(cart().lines[0]?.compareAtPrice).toBeNull()
    expect(selectSavings(cart())).toBe(0)
    expect(
      sanitizeLines([
        { ...item({ unitPrice: 190, compareAtPrice: 190 }), key: 'k', quantity: 1 },
      ])[0]?.compareAtPrice,
    ).toBeNull()
  })
})

describe('selectors', () => {
  it('derive count, subtotal and savings', () => {
    cart().addItem(item(), 2)
    cart().addItem(
      item({ variantId: 'v2', unitPrice: 0.1, compareAtPrice: null, maxQuantity: 10 }),
      3,
    )
    const state = cart()
    expect(selectItemCount(state)).toBe(5)
    expect(selectSubtotal(state)).toBe(320.3) // no floating point noise
    expect(selectSavings(state)).toBe(60)
  })
})

describe('persistence', () => {
  it('persists only the lines under a versioned key', () => {
    cart().addItem(item())
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}')
    expect(stored.version).toBe(1)
    expect(Object.keys(stored.state)).toEqual(['lines'])
    expect(stored.state.lines[0].quantity).toBe(1)
  })

  it('rehydrates from storage', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ version: 1, state: { lines: [{ ...item(), key: 'p1:v1', quantity: 2 }] } }),
    )
    await useCartStore.persist.rehydrate()
    expect(cart().lines[0]?.quantity).toBe(2)
  })

  it('drops corrupted lines instead of crashing', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        state: { lines: [{ nope: true }, { ...item(), key: 'k', quantity: 1 }] },
      }),
    )
    await useCartStore.persist.rehydrate()
    expect(cart().lines).toHaveLength(1)
    expect(sanitizeLines('garbage')).toEqual([])
  })

  it('migrates the v0 shape', () => {
    const migrated = migrateCart({ items: [{ ...item(), key: 'k', qty: 3 }] }, 0)
    expect(migrated.lines[0]?.quantity).toBe(3)
  })
})
