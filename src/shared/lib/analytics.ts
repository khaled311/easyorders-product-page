/**
 * Minimal analytics seam (GA4 / GTM `dataLayer` compatible). Components call `track()` with
 * typed events; swapping the vendor later means changing this file only.
 */
export type AnalyticsEvent =
  | { name: 'view_item'; productId: string; price: number }
  | { name: 'select_variant'; productId: string; variation: string; option: string }
  | {
      name: 'add_to_cart'
      productId: string
      variantId: string | null
      quantity: number
      price: number
    }
  | { name: 'remove_from_cart'; productId: string; variantId: string | null }
  | { name: 'begin_checkout'; value: number; items: number }
  | { name: 'share'; productId: string; method: 'native' | 'clipboard' }
  | { name: 'add_to_wishlist' | 'remove_from_wishlist'; productId: string }

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

export function track(event: AnalyticsEvent): void {
  if (typeof window === 'undefined') return
  const { name, ...params } = event
  window.dataLayer ??= []
  window.dataLayer.push({ event: name, ...params })
  if (import.meta.env.DEV && import.meta.env.MODE !== 'test')
    console.debug('[analytics]', name, params)
}
