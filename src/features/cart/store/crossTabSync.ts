import { CART_STORAGE_KEY, useCartStore } from './cartStore'

/**
 * Keeps the cart identical across open tabs: when another tab writes the cart to
 * localStorage, re-hydrate from it. Returns an unsubscribe function.
 */
export function startCartCrossTabSync(): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY && event.storageArea === localStorage) {
      void useCartStore.persist.rehydrate()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => window.removeEventListener('storage', onStorage)
}
