/** Shared dynamic import so the lazy component and the preloader hit the same chunk. */
export const loadCartDrawer = () => import('./CartDrawer')

/** Warm the chunk on hover/focus of the cart button so opening feels instant. */
export function preloadCartDrawer() {
  void loadCartDrawer()
}
