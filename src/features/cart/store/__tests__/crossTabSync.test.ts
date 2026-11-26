import { afterEach, describe, expect, it } from 'vitest'
import { CART_STORAGE_KEY, useCartStore } from '../cartStore'
import { startCartCrossTabSync } from '../crossTabSync'

const line = {
  key: 'p1::v1',
  productId: 'p1',
  variantId: 'v1',
  slug: 'sneakers',
  name: 'Sneakers',
  image: null,
  options: [],
  unitPrice: 190,
  compareAtPrice: null,
  maxQuantity: 5,
  quantity: 2,
}

/** What another tab does: write the cart, then the browser fires `storage` here. */
function writeFromAnotherTab(key: string) {
  localStorage.setItem(key, JSON.stringify({ state: { lines: [line] }, version: 1 }))
  window.dispatchEvent(new StorageEvent('storage', { key, storageArea: localStorage }))
}

describe('cart cross-tab sync', () => {
  let stop: (() => void) | undefined
  afterEach(() => stop?.())

  it('reloads the cart when another tab changes it', async () => {
    stop = startCartCrossTabSync()
    writeFromAnotherTab(CART_STORAGE_KEY)
    await expect.poll(() => useCartStore.getState().lines).toHaveLength(1)
    expect(useCartStore.getState().lines[0]).toMatchObject({ key: 'p1::v1', quantity: 2 })
  })

  it('ignores other keys, and stops listening when stopped', async () => {
    stop = startCartCrossTabSync()
    writeFromAnotherTab('something-else')
    stop()
    writeFromAnotherTab(CART_STORAGE_KEY)
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(useCartStore.getState().lines).toHaveLength(0)
  })
})
