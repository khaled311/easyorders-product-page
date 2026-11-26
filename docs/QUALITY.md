# Accessibility, performance and security

[← Back to the README](../README.md)

## Accessibility

- Variations are ARIA **radio groups** with roving focus: Tab enters the group once, and the arrow keys move and select. Unavailable options stay focusable and are announced as disabled.
- Validation errors are linked with `aria-invalid` / `aria-describedby`, and the first missing group receives focus.
- The gallery has keyboard support (←/→ on any gallery control, Enter/Space to zoom, Esc to reset). Image changes are announced.
- Review filters are real checkboxes in named `fieldset`s, the tabs are toggle buttons (`aria-pressed`), pagination is a `nav` with `aria-current`, and the rating breakdown has screen-reader text for each row.
- Some text colors come straight from the design (light grays such as `#818B9C` on white) and are below the WCAG AA contrast ratio. I kept them to match the design; in a real project I'd raise this with the designer.
- The cart drawer, image viewer and mobile review filters are native `<dialog>` modals (`shared/ui/Modal.tsx`): inert background, focus moved in and returned on close, Esc and backdrop click to close, scroll lock.
- Toasts are announced through a polite live region. There is a skip link, visible focus styles everywhere, and `prefers-reduced-motion` is respected.

## Performance

- **Code splitting:** the cart drawer loads only when the cart is first opened. The chunk is preloaded on hover/focus of the cart icon. React and TanStack Query are in long-lived vendor chunks.
- **Images:** the main image uses `fetchpriority="high"`, thumbnails and swatches use `loading="lazy"`, and every image has a fixed aspect-ratio box, so there is no layout shift. The loading skeleton mirrors the real layout.
- **Rendering:** the cart badge subscribes to a single number. Heavy components are memoized. The zoom effect follows the pointer through a CSS variable, with no React render on mouse move.
- **Offline (PWA):** a hand-written service worker (`public/sw.js`, no plugin) makes the page work offline after one visit: page network-first, hashed `/assets` cache-first, `/api` network-first with the last good response as fallback, product photos and fonts stale-while-revalidate. A web manifest with regular and maskable icons makes it installable. It's registered in production builds only.
- **API:** 5-minute cache, retries with exponential backoff for network/5xx errors only (never for 404 or invalid payloads), a 10s timeout, and request cancellation.

Production build (gzip): entry ≈ 61 KB + React ≈ 66 KB + Query ≈ 13 KB. Loaded only on demand: the cart drawer (≈ 2 KB), the image viewer (≈ 1.7 KB) and the mobile review filters (≈ 0.8 KB), with the shared `Modal` (≈ 0.8 KB). The mock data (≈ 6 KB) is a separate chunk, requested after the product, so it doesn't delay the first render.

**Dependencies are kept small.** At runtime: React, TanStack Query, Zustand + Immer (all asked for by the task), zod (validates the API response) and DOMPurify (sanitizes the merchant HTML), plus `tailwind-merge` for class overrides. Things the platform already does are not packages: dialogs use `<dialog>`, and the class helper uses `tailwind-merge` alone (no `clsx`).

## Security

Merchant HTML (the description) goes through DOMPurify with a small allow-list of tags. Inline styles and scripts are stripped, and links get `rel="noopener noreferrer nofollow"`.
