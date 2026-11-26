import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

/** Bonus: a persisted wishlist of product ids, same pattern as the cart. */
interface WishlistState {
  ids: string[]
  toggle: (productId: string) => boolean
  has: (productId: string) => boolean
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    immer((set, get) => ({
      ids: [],
      toggle: (productId) => {
        const added = !get().ids.includes(productId)
        set((state) => {
          state.ids = added ? [...state.ids, productId] : state.ids.filter((id) => id !== productId)
        })
        return added
      },
      has: (productId) => get().ids.includes(productId),
    })),
    {
      name: 'eo-wishlist',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
)
