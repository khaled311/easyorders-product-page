import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { useCartStore } from '@/features/cart/store/cartStore'
import { useWishlistStore } from '@/features/wishlist/store/wishlistStore'
import { useToastStore } from '@/shared/store/toastStore'
import { useUiStore } from '@/shared/store/uiStore'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  cleanup()
  server.resetHandlers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  useCartStore.setState({ lines: [] })
  useWishlistStore.setState({ ids: [] })
  useUiStore.setState({ isCartOpen: false })
  useToastStore.setState({ toasts: [] })
})

afterAll(() => server.close())

// jsdom gaps used by the UI.
// <dialog>: jsdom has the element but not showModal()/close(). Enough of them for the tests:
// open/close, the `close` event, and focus returning to where it was.
if (!HTMLDialogElement.prototype.showModal) {
  const returnFocus = new WeakMap<HTMLDialogElement, Element | null>()
  HTMLDialogElement.prototype.showModal = function showModal() {
    returnFocus.set(this, document.activeElement)
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    if (!this.open) return
    this.open = false
    this.dispatchEvent(new Event('close'))
    const previous = returnFocus.get(this)
    if (previous instanceof HTMLElement) previous.focus()
  }
}
Element.prototype.scrollIntoView ??= function scrollIntoView() {}
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia
