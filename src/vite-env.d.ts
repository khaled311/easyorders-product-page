/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_STORE_SLUG?: string
  readonly VITE_DEFAULT_PRODUCT_SLUG?: string
  readonly VITE_CURRENCY?: string
  readonly VITE_LOCALE?: string
  readonly VITE_DEMO_SECTIONS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
