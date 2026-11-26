import { beforeEach, describe, expect, it } from 'vitest'
import { useWishlistStore } from '../wishlistStore'

describe('wishlistStore', () => {
  beforeEach(() => useWishlistStore.setState({ ids: [] }))

  it('toggles a product and reports whether it was added', () => {
    const { toggle, has } = useWishlistStore.getState()
    expect(toggle('p1')).toBe(true)
    expect(has('p1')).toBe(true)
    expect(useWishlistStore.getState().ids).toEqual(['p1'])

    expect(toggle('p2')).toBe(true)
    expect(toggle('p1')).toBe(false)
    expect(has('p1')).toBe(false)
    expect(useWishlistStore.getState().ids).toEqual(['p2'])
  })

  it('persists only the ids to localStorage', () => {
    useWishlistStore.getState().toggle('p1')
    const saved = JSON.parse(localStorage.getItem('eo-wishlist') ?? '{}') as {
      state: unknown
      version: number
    }
    expect(saved).toEqual({ state: { ids: ['p1'] }, version: 1 })
  })

  it('restores saved ids on rehydrate', async () => {
    localStorage.setItem('eo-wishlist', JSON.stringify({ state: { ids: ['p9'] }, version: 1 }))
    await useWishlistStore.persist.rehydrate()
    expect(useWishlistStore.getState().has('p9')).toBe(true)
  })
})
