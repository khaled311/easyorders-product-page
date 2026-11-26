/**
 * Runtime configuration. Every value has a safe default so the app runs with no `.env` file.
 * `VITE_API_BASE_URL` points at a same-origin path that the dev server / host proxies to
 * EasyOrders, so the browser never makes a cross-origin call.
 */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  storeSlug: import.meta.env.VITE_STORE_SLUG ?? 'clear-theme',
  defaultProductSlug: import.meta.env.VITE_DEFAULT_PRODUCT_SLUG ?? 'Sneakers12',
  currency: import.meta.env.VITE_CURRENCY ?? 'EGP',
  locale: import.meta.env.VITE_LOCALE ?? 'en-EG',
  /**
   * Fills what the API has no data for (Related Product, Popular this week, reviews, the sold
   * count) from local mock data, as the Easy Orders team asked. On by default. To see the page
   * with API data only: build with `VITE_DEMO_SECTIONS=false`, or open it with `?demo=off`.
   */
  demoSections:
    import.meta.env.VITE_DEMO_SECTIONS !== 'false' &&
    !(
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('demo') === 'off'
    ),
} as const
