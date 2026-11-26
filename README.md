# EasyOrders — Product Detail Page

A responsive product detail page built from the provided Figma design and the EasyOrders product API.
It includes variant selection, a persistent cart, and tests from unit level up to end-to-end.

**Live demo:** https://easyorders-product-page.vercel.app

**Stack:** React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · Zustand + Immer · TanStack Query · zod · Vitest + Testing Library + MSW · Playwright

### Highlights

- **Built from the Figma file and checked against it** at 1512px and 375px, in the real font. The few places where the API data differs from the design are listed in [a table](#where-the-design-and-the-data-differ).
- **Prices match the EasyOrders storefront.** The API sends both a product sale price and variant prices; [the rule](#business-rules-the-api-forced-me-to-decide) was decided by checking what their own storefront shows.
- **A cart you can trust:** Zustand + Immer, persisted, synced across tabs, and re-priced from the live product so a saved cart never shows an old price.
- **Tested at every level:** 114 Vitest tests (unit, component, integration against the recorded API response) and 12 Playwright tests on desktop and mobile, run in CI on every push.
- **Accessible and fast:** ARIA radio groups with arrow keys, native `<dialog>` modals, no layout shift, ≈ 61 KB of app JS (gzip), and offline support as a PWA.

---

## Quick start

```bash
pnpm install
pnpm dev             # http://localhost:5173
```

No `.env` file is needed. Every setting has a default (see [`.env.example`](./.env.example)).

**Mock data.** The API has no data for some parts of the design: "Related Product", "Popular this week", the reviews, and the sold count next to the price. The Easy Orders team asked for mock data in these cases, so they are filled from local mock data (`src/mocks/`) and are **on by default**. Product details, variants, prices and images always come from the API. To see the page with API data only:

```bash
# open any page with ?demo=off, e.g. http://localhost:5173/?demo=off
VITE_DEMO_SECTIONS=false pnpm dev    # or pnpm build
```

| Script               | What it does                                           |
| -------------------- | ------------------------------------------------------ |
| `pnpm dev`           | Dev server. `/api` is proxied to `api.easy-orders.net` |
| `pnpm build`         | Typecheck + production build into `dist/`              |
| `pnpm preview`       | Serves the build (also with the `/api` proxy)          |
| `pnpm test`          | Unit, component and integration tests (Vitest)         |
| `pnpm test:coverage` | Same, with a coverage report                           |
| `pnpm e2e`           | Playwright end-to-end tests (desktop + mobile)         |
| `pnpm e2e:install`   | One-time download of the Playwright browser            |
| `pnpm lint`          | oxlint (correctness, hooks, a11y, imports)             |
| `pnpm verify`        | typecheck → lint → tests → build. Run before pushing   |

Other products: open `/products/<slug>` (for example `/products/Sneakers12`).

---

## Architecture

```
src/
├── main.tsx                 entry: providers, service worker
├── app/                     App, providers, QueryClient, slug-from-URL routing
├── config/env.ts            typed runtime config with defaults
├── features/
│   ├── product/
│   │   ├── api/             zod schema → mapper → fetch → React Query hook
│   │   ├── model/           domain types + pure logic (variants, pricing, cart pricing)
│   │   ├── hooks/           useVariantSelection (page-local state)
│   │   └── components/
│   │       ├── page/        ProductPage (loading/error states), ProductView (wires the page)
│   │       ├── gallery/     ProductGallery, ImageCrossfade, lazy ImageViewer
│   │       ├── details/     ProductPrice, StockStatus, ProductDescription
│   │       ├── purchase/    VariationSelector, AddToCartForm
│   │       └── shelf/       ProductShelf (Related / Popular)
│   ├── reviews/
│   │   ├── model/           summary, filters, URL state (pure)
│   │   └── components/      ProductReviews, RatingSummary, ReviewItem, filters panel + lazy sheet
│   ├── cart/
│   │   ├── model/           cart types
│   │   ├── store/           Zustand + Immer + persist, selectors, cross-tab sync
│   │   └── components/      CartButton, lazy CartDrawer, CartLineItem
│   └── wishlist/store/      persisted wishlist
├── layout/                  AnnouncementBar, Header, Breadcrumbs, Footer
├── mocks/                   mock data for what the API lacks (lazy chunk, same domain types)
├── shared/                  http client, ui kit, lib (format, sanitize, analytics), ui stores
└── test/                    test setup, MSW server, real API fixture, render helpers
```

The code is organized by feature. Each feature keeps its API, model, state and UI together, and a feature's components are grouped by the part of the page they build. Tests sit in a `__tests__/` folder next to the code they cover. Features import each other only through their `model` and `store` modules, and code is moved to `shared/` only once a second feature uses it.

### Data flow

```
EasyOrders API ──► zod schema ──► mapper ──► Product (domain model) ──► components
 (raw JSON)       (validates)    (normalises)   (what the UI depends on)
```

- **The API boundary is validated at runtime.** If the payload has an unexpected shape, the page shows a clear error instead of rendering `undefined`. The schema uses `zod/mini` to keep it to a few KB.
- **Components never see the raw API shape.** The mapper turns `sale_price: 0` into "no sale", `null` arrays into `[]`, `variation_props` into `{ color: 'brown', size: '40' }`, removes duplicate categories, and builds the gallery from `thumb + images + color photos`. If the API changes, only one file changes.
- **Pricing and variant logic are pure functions** in `features/product/model`. They are framework-free and unit-tested directly.

### State management

There are three kinds of state, and each has its own home:

| State                     | Where                               | Why                                                             |
| ------------------------- | ----------------------------------- | --------------------------------------------------------------- |
| Server data (product)     | TanStack Query                      | caching, retries, request cancellation, loading/error states    |
| Cart, wishlist            | Zustand + Immer + `persist`         | shared across the app, survives reloads                         |
| Selected variant, gallery | `useVariantSelection` / local state | belongs to one page and resets when the product changes         |
| Drawer open, toasts       | small Zustand UI stores             | transient. Never persisted, so a reload doesn't reopen the cart |

**Cart store** (`features/cart/store/cartStore.ts`)

- Each line has a key of `productId:variantId`. Adding the same variant again merges into the existing line.
- **Immer** keeps updates readable (`line.quantity = …`) while staying immutable. A test checks that subscribers get new references.
- **Quantities are always valid.** They are clamped to `[1, maxQuantity]`. `addItem` returns a result (`added | capped | rejected`) so the UI can explain what happened. `decrement` never removes a line; only `setQuantity(0)` or `removeItem` does.
- **Persistence:** the cart is saved under a versioned key (`eo-cart`, v1). `partialize` saves only the lines, `migrate` upgrades older shapes, and a custom `merge` drops corrupted lines instead of crashing on a bad `localStorage` value.
- **Cross-tab sync:** the cart re-hydrates when another tab writes to it (`storage` event).
- **Totals are derived, not stored.** Selectors (`selectItemCount`, `selectSubtotal`, `selectSavings`) return primitives, so components re-render only when the number actually changes, and totals can't drift out of sync.
- **Stored lines are re-priced.** Each line is a snapshot taken when it was added, so a saved cart could show an old price or discount. When the product loads, `syncProductLines` updates its lines from the fresh data (price, sale, name, limit), removes lines that can no longer be bought, and a toast says so. A "was" price is only kept when it is above the price paid, so the drawer never shows a fake saving. A real checkout would still re-price on the server.

### Business rules the API forced me to decide

The real payload has some ambiguous parts. I checked each rule against EasyOrders' own storefront for the same product (`clear-theme.myeasyorders.com/products/Sneakers12`), so the page behaves like theirs. Each rule is covered by tests:

1. **Stock:** every variant has `quantity: 0`, but `track_stock` is `false`. On their storefront the product can be added to the cart, so quantities are ignored when stock isn't tracked (capped at 10 per line). When stock _is_ tracked, a variant at 0 is disabled, unless `disable_orders_for_no_stock` is `false`, in which case it can still be ordered (back-order). All three cases are tested.
2. **Price:** the product has `price: 190, sale_price: 160`, but every variant is `190` with `sale_price: 0`. Their storefront shows **190 EGP with no discount**, so a variant is priced by its own fields only (`0` means no sale). The product-level sale applies only to products without variants. Before the selection is complete, the page shows the price shared by the remaining variants (or "From" the lowest), so the price never jumps when the size is picked.
3. **Reviews:** the request uses `?join=reviews`, but the response contains no `reviews` field. The schema accepts reviews when present, and the reviews section renders them.
4. **Initial selection:** the color is preselected (so the gallery shows it), but the size is not. Shoes need a deliberate size choice, and this is where the validation applies. (Their storefront preselects the first size; I chose explicit selection to avoid wrong-size orders.)

### Variant selection

- `isOptionAvailable(product, selection, variation, option)` checks whether at least one purchasable variant exists for that option together with the other current choices. This drives the disabled state of each option.
- `selectOption` applies a choice and **clears any other choice it makes impossible**, so the selection can never point at a combination that doesn't exist.
- Picking a color jumps the gallery to that color's photo, and clicking a color's photo selects that color.

---

## UI and design

- **Design tokens** (colors, fonts) are defined once in `src/index.css` via Tailwind v4 `@theme`, using values from the Figma file. The whole UI uses Clash Grotesk (400/500/600/700) from Fontshare with `font-display: swap`.
- **Breakpoints:** mobile-first. From `md` (tablet) the layout is two balanced columns, with a sticky gallery. From `lg` the exact desktop measurements apply (458px gallery, 52px action column, 520px info column, 135px gutter).
- **Where the design and the data differ:** see the table below. Every difference is deliberate.

### Components

Props are typed and documented in the code; this is the map (paths are under `src/features/` or `src/shared/`).

| Component                                 | Where                         | What it does                                                                                    | Main props                                                                                    |
| ----------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `ProductView`                             | `product/components/page`     | The page: wires the product, the variant selection, the cart and the sections                   | `product`                                                                                     |
| `ProductGallery`                          | `product/components/gallery`  | Main image, thumbnails, arrows, hover zoom, wishlist and share buttons; opens `ImageViewer`     | `images`, `activeIndex`, `onActiveIndexChange`, `isWishlisted`, `onToggleWishlist`, `onShare` |
| `ImageViewer`                             | `product/components/gallery`  | Full-screen viewer: click to zoom, pan, swipe, arrow keys (lazy-loaded)                         | `open`, `onClose`, `images`, `activeIndex`, `onActiveIndexChange`                             |
| `VariationSelector`                       | `product/components/purchase` | One variation (color or size) as an ARIA radio group; unavailable options disabled              | `variation`, `value`, `onSelect`, `isAvailable`, `showError`                                  |
| `ProductPrice`                            | `product/components/details`  | Price, with the old price struck through when on sale                                           | `price` (from `resolvePrice`)                                                                 |
| `StockStatus`                             | `product/components/details`  | "1,238 Sold • ★ 4.8", plus "Only N left" / "Out of stock" when it applies                       | `inStock`, `remaining`, `reviews`, `soldCount`                                                |
| `AddToCartForm`                           | `product/components/purchase` | Quantity, Add To Cart and Checkout Now, with validation feedback                                | `maxQuantity`, `isPurchasable`, `onAdd`, `onCheckout`                                         |
| `ProductDescription`                      | `product/components/details`  | Sanitized merchant HTML, four lines with See More at the end of the last one                    | `html`                                                                                        |
| `ProductReviews`                          | `reviews/components`          | Rating summary, filters (sidebar or mobile sheet), tabs, list, pagination; state in the URL     | `reviews`, `initialHelpfulVotes`                                                              |
| `ProductShelf`                            | `product/components/shelf`    | A titled row of product cards ("Related Product", "Popular this week")                          | `title`, `products`, `onViewAll`                                                              |
| `CartButton` / `CartDrawer`               | `cart/components`             | Header button with the count badge; the slide-out cart (lazy-loaded), reads the cart store      | none (store-driven)                                                                           |
| `CartLineItem`                            | `cart/components`             | One cart line: image, options, quantity, remove                                                 | `line`, `onQuantityChange`, `onRemove`                                                        |
| `Modal`                                   | `shared/ui`                   | Native `<dialog>` with transitions, Esc/backdrop close, scroll lock                             | `open`, `onClose`, `labelledBy`, `backdropClassName`                                          |
| `QuantityStepper`                         | `shared/ui`                   | − / input / + with min and max, typing allowed                                                  | `value`, `min`, `max`, `onChange`, `label`, `size`                                            |
| `Button`, `Pagination`, `Rule`, `Toaster` | `shared/ui`                   | Design-system pieces: button variants, page numbers with "…", the design's dashed rules, toasts | see each file                                                                                 |

### Where the design and the data differ

The Figma file is a generic fashion template, while the data comes from a real EasyOrders product. Where they don't line up, I kept the design's layout and style and adapted the content:

| The design shows                                            | What the page does                                                                                                                                                                                                                                                                                              | Why                                                                                                                           |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| No quantity selector                                        | A "Quantity:" row with a stepper, under the sizes, using the same label style and spacing as the size row                                                                                                                                                                                                       | The brief asks for a quantity selector with min/max limits. Styling it like the size row makes it read as part of the design. |
| "1,238 Sold • ★ 4.5" next to the price                      | Same row: "1,238 Sold • ★ 4.8". The sold count is mock data; the rating is the average of the reviews shown. "Only N left" or "Out of stock" is added in front when it applies                                                                                                                                  | The API has no sold count or rating, and the team asked for mock data. The brief asks for a stock indicator.                  |
| A brand line above the title ("John Lewis ANYDAY")          | The product's categories in the same line and style ("Mules · women heels · Moc Toe Boots")                                                                                                                                                                                                                     | The API has no brand field. This covers the brief's "categories/tags" without adding UI that isn't in the design.             |
| Solid color swatches                                        | Each swatch shows that color's photo, and choosing a color switches the gallery to it                                                                                                                                                                                                                           | The API sends an image for each color, not a color code.                                                                      |
| Portrait product photos                                     | The square product photos are shown whole (`object-contain`), with their white background blended into the frame's `#F2F2F2`                                                                                                                                                                                    | Cropping square photos into the portrait frame cut off a quarter of the shoe on each side.                                    |
| No image viewer                                             | Hover zooms in place; click opens a full-screen viewer with click-to-zoom, pan, arrows, swipe and Esc. It is lazy-loaded (≈1.7 KB gzip)                                                                                                                                                                         | The brief asks for "zoom on hover/click".                                                                                     |
| "Delivery T&C" on desktop only                              | Same: desktop only. It shows a short delivery note, and "View Size Chart" says no chart is available                                                                                                                                                                                                            | Matches the Figma frames (the mobile frame has no link). The API has no content for either.                                   |
| "Checkout Now"                                              | Adds the selection to the cart and opens the cart                                                                                                                                                                                                                                                               | Checkout itself is outside the task.                                                                                          |
| "Product Reviews" with a rating summary, filters and a list | Built in full (summary, rating/topic filters, tabs, helpful votes, pagination) with 76 mock reviews. The filters and page are kept in the URL (e.g. `?review_rating=5,4&review_page=2`), so a filtered view can be shared. With mock data off it shows the API's reviews, or an empty state when there are none | The response has no reviews, even with `join=reviews`. The Easy Orders team asked for mock data.                              |
| "Related Product" and "Popular this week" sections          | Built, fed by mock products. Hidden when mock data is off                                                                                                                                                                                                                                                       | The endpoint returns no related or popular products. The Easy Orders team asked for mock data.                                |

### Accessibility

- Variations are ARIA **radio groups** with roving focus: Tab enters the group once, and the arrow keys move and select. Unavailable options stay focusable and are announced as disabled.
- Validation errors are linked with `aria-invalid` / `aria-describedby`, and the first missing group receives focus.
- The gallery has keyboard support (←/→ on any gallery control, Enter/Space to zoom, Esc to reset). Image changes are announced.
- Review filters are real checkboxes in named `fieldset`s, the tabs are toggle buttons (`aria-pressed`), pagination is a `nav` with `aria-current`, and the rating breakdown has screen-reader text for each row.
- Some text colors come straight from the design (light grays such as `#818B9C` on white) and are below the WCAG AA contrast ratio. I kept them to match the design; in a real project I'd raise this with the designer.
- The cart drawer, image viewer and mobile review filters are native `<dialog>` modals (`shared/ui/Modal.tsx`): inert background, focus moved in and returned on close, Esc and backdrop click to close, scroll lock.
- Toasts are announced through a polite live region. There is a skip link, visible focus styles everywhere, and `prefers-reduced-motion` is respected.

### Performance

- **Code splitting:** the cart drawer loads only when the cart is first opened. The chunk is preloaded on hover/focus of the cart icon. React and TanStack Query are in long-lived vendor chunks.
- **Images:** the main image uses `fetchpriority="high"`, thumbnails and swatches use `loading="lazy"`, and every image has a fixed aspect-ratio box, so there is no layout shift. The loading skeleton mirrors the real layout.
- **Rendering:** the cart badge subscribes to a single number. Heavy components are memoized. The zoom effect follows the pointer through a CSS variable, with no React render on mouse move.
- **Offline (PWA):** a hand-written service worker (`public/sw.js`, no plugin) makes the page work offline after one visit: page network-first, hashed `/assets` cache-first, `/api` network-first with the last good response as fallback, product photos and fonts stale-while-revalidate. A web manifest with regular and maskable icons makes it installable. It's registered in production builds only.
- **API:** 5-minute cache, retries with exponential backoff for network/5xx errors only (never for 404 or invalid payloads), a 10s timeout, and request cancellation.

Production build (gzip): entry ≈ 61 KB + React ≈ 66 KB + Query ≈ 13 KB. Loaded only on demand: the cart drawer (≈ 2 KB), the image viewer (≈ 1.7 KB) and the mobile review filters (≈ 0.8 KB), with the shared `Modal` (≈ 0.8 KB). The mock data (≈ 6 KB) is a separate chunk, requested after the product, so it doesn't delay the first render.

**Dependencies are kept small.** At runtime: React, TanStack Query, Zustand + Immer (all asked for by the task), zod (validates the API response) and DOMPurify (sanitizes the merchant HTML), plus `tailwind-merge` for class overrides. Things the platform already does are not packages: dialogs use `<dialog>`, and the class helper uses `tailwind-merge` alone (no `clsx`).

### Security

Merchant HTML (the description) goes through DOMPurify with a small allow-list of tags. Inline styles and scripts are stripped, and links get `rel="noopener noreferrer nofollow"`.

---

## Testing

| Level       | Files                                                                                                          | What it covers                                                                                                                                                                                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit        | `variants.test.ts`, `pricing.test.ts`                                                                          | availability, clearing conflicting choices, preselection, back-orders, variant pricing, "From" price                                                                                                                                                             |
| Unit        | `cartStore.test.ts`, `cartPricing.test.ts`, `crossTabSync.test.ts`, `wishlistStore.test.ts`, `routing.test.ts` | merge, caps, invalid input, immutability, selectors, persistence, corrupted storage, migration, re-pricing stored lines, cross-tab sync, wishlist, `/products/:slug` parsing                                                                                     |
| Unit        | `product.mapper.test.ts`, `http.test.ts`                                                                       | the **real API payload** through schema + mapper, null tolerance, rejection of a bad shape; HTTP/parse errors and the `AbortSignal.any` fallback                                                                                                                 |
| Unit        | `reviews.test.ts`, `reviewsUrl.test.ts`, `pagination.test.ts`                                                  | rating summary and breakdown, tab/rating/topic filters, reading and writing them in the URL, page numbers with "…"                                                                                                                                               |
| Component   | `VariationSelector.test.tsx`, `QuantityStepper.test.tsx`                                                       | ARIA roles, keyboard navigation, disabled options, clamping                                                                                                                                                                                                      |
| Component   | `ProductReviews.test.tsx`                                                                                      | summary, paging, filters reset to page 1, filters and page read from and written to the URL, empty results, collapsible groups, helpful votes, mobile filter sheet                                                                                               |
| Integration | `App.test.tsx`                                                                                                 | full app + MSW: wishlist and header count, loading → render, categories, validation, add/merge/update/remove/undo, persistence, cart image of the chosen color, re-pricing a stale saved cart, image viewer (focus, keys, zoom), error + retry, 404, bad payload |
| Integration | `App.demo.test.tsx`                                                                                            | the same app with mock data on: section order, cards, mock reviews, "1,238 Sold • ★ 4.8" next to the price                                                                                                                                                       |
| E2E         | `e2e/pwa.spec.ts`                                                                                              | the manifest and its icons; the page loading offline from the service worker after one visit                                                                                                                                                                     |
| E2E         | `e2e/product-page.spec.ts`                                                                                     | production build in Chromium on desktop and mobile: full purchase flow, reload persistence, gallery keyboard navigation, image viewer, mock sections (review filters and paging, and reopening a filtered link)                                                  |

The tests use **`src/test/fixtures/product.json`**, a recorded copy of the real API response. Tests are deterministic and work offline.

### Why two test runners

Only **two runners**: Vitest for unit, component and integration tests, and Playwright for E2E. jsdom, Testing Library, user-event, jest-dom and MSW are helpers that run inside Vitest.

- **Speed:** the 114 Vitest tests run in about 12 s. A browser per test would make the fast feedback loop much slower.
- **Shared config:** Vitest reuses `vite.config.ts`, so aliases, TypeScript and the MSW setup work with no extra setup. It also has `vi.mock` and fake timers built in.
- **Stability:** Playwright can mount components, but its component-testing API was replaced in v1.62 (story + gallery instead of inline JSX). I didn't want to build the suite on an API that changed months ago.
- **Right tool per level:** Playwright tests what jsdom can't: the production build, real layout, real focus and real mobile viewports.

---

## Bonus points

| Bonus                   | Status                                                                                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wishlist                | Done. The heart on the gallery saves the product (persisted like the cart, synced to the header count badge).                                                               |
| Product comparison      | Not done. It isn't in the design, and the mock products have no specs to compare beyond name, price and rating, so a comparison table would add UI without real content.    |
| Social sharing          | Done. The share button in the design opens the native share sheet (`navigator.share`) where there is one, and copies the link elsewhere. Review filters are in the URL too. |
| Product reviews         | Done. Rating summary, filters, tabs, helpful votes and pagination, as in the design (mock reviews, as the team asked).                                                      |
| Product recommendations | Done. "Related Product" and "Popular this week" shelves, as in the design (mock products).                                                                                  |
| Keyboard navigation     | Done. Radio groups with arrow keys for variants, gallery arrows, Esc on every dialog, a skip link and visible focus everywhere (see Accessibility).                         |
| Analytics               | Done. `track()` in `shared/lib/analytics.ts` sends typed GA4-style events to `window.dataLayer`: view, variant choice, add/remove from cart and wishlist, checkout, share.  |
| PWA                     | Done. Installable (manifest + icons) and works offline after the first visit (service worker, see Performance).                                                             |

## API and CORS

The browser always calls the same origin (`/api/v1/products/slug/clear-theme/<slug>?join=reviews`):

- **Development:** the Vite proxy forwards `/api` to `https://api.easy-orders.net`.
- **Production:** `vercel.json` rewrites `/api/*` to the API (the same can be done with Netlify `_redirects` or an nginx `proxy_pass`).

So CORS never affects the app, and the API origin can be changed without a rebuild.

## Deployment (Vercel)

1. Push the repository to GitHub and import it in Vercel. The framework is detected as Vite.
2. The build command is `pnpm build` and the output directory is `dist`. No environment variables are required. Mock data is on; open the page with `?demo=off` to see the API data alone.
3. `vercel.json` sets up the API rewrite, an SPA fallback, and immutable caching for hashed assets.

CI (`.github/workflows/ci.yml`) runs formatting, typecheck, lint, tests with coverage, the build, and the E2E tests on every push and pull request.

---

## Trade-offs and next steps

- **No router library.** It's a single page, so a 3-line slug parser is enough. With more pages I'd add TanStack Router or React Router, and keep the selected variant in the URL (`?color=black&size=42`) for shareable links.
- **Icons and logo** are exported from the Figma file (`src/assets`). Icons are inlined as components with `currentColor` so they follow hover and state; the design's single chevron is reused (rotated) for the gallery arrows, the newsletter button and the dropdowns. The logo is a 3x PNG. The few UI glyphs the design doesn't draw (close, trash, plus/minus, alerts) are inlined from Lucide's path data, so no icon package ships for ten icons.
- **SSR/SEO:** for a real storefront I'd render this page on the server (Next.js / TanStack Start) with Product JSON-LD. A client-only SPA was the right size for this task.
- **Prices in the cart** are re-checked only when the product page loads. A store with many products would re-price the whole cart from a cart endpoint, and checkout must re-price on the server.
