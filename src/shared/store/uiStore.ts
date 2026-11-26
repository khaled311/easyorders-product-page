import { create } from 'zustand'

/** Transient UI state. Kept apart from the cart so it's never persisted or synced. */
interface UiState {
  isCartOpen: boolean
  openCart: () => void
  closeCart: () => void
}

export const useUiStore = create<UiState>()((set) => ({
  isCartOpen: false,
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
}))
