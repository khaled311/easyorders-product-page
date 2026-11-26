# EasyOrders — Product Detail Page

A responsive product detail page built from the provided Figma design and the EasyOrders product API.
It includes variant selection, a persistent cart, and tests from unit level up to end-to-end.

**Live demo:** https://easyorders-product-page.vercel.app

**Stack:** React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · Zustand + Immer · TanStack Query · zod · Vitest + Testing Library + MSW · Playwright

### Highlights

- **Built from the Figma file and checked against it** at 1512px and 375px, in the real font. The few places where the API data differs from the design are listed in [a table](docs/DECISIONS.md#where-the-design-and-the-data-differ).
- **Prices match the EasyOrders storefront.** The API sends both a product sale price and variant prices; [the rule](docs/DECISIONS.md#business-rules-the-api-forced-me-to-decide) was decided by checking what their own storefront shows.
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

## Documentation

| Read this                                                  | For                                                                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [Architecture](docs/ARCHITECTURE.md)                       | data flow, state management (cart store), the components and their props, API and CORS                                    |
| [Decisions](docs/DECISIONS.md)                             | where the design and the API data differ, the price and stock rules checked against the EasyOrders storefront, trade-offs |
| [Testing](docs/TESTING.md)                                 | what each test level covers, and why Vitest + Playwright                                                                  |
| [Accessibility, performance and security](docs/QUALITY.md) | keyboard and screen-reader support, bundle size, offline (PWA), dependencies, sanitizing merchant HTML                    |

---

## Bonus points

| Bonus                   | Status                                                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Wishlist                | Done. The heart on the gallery saves the product (persisted like the cart, synced to the header count badge).                                                                        |
| Product comparison      | Not done. It isn't in the design, and the mock products have no specs to compare beyond name, price and rating, so a comparison table would add UI without real content.             |
| Social sharing          | Done. The share button in the design opens the native share sheet (`navigator.share`) where there is one, and copies the link elsewhere. Review filters are in the URL too.          |
| Product reviews         | Done. Rating summary, filters, tabs, helpful votes and pagination, as in the design (mock reviews, as the team asked).                                                               |
| Product recommendations | Done. "Related Product" and "Popular this week" shelves, as in the design (mock products).                                                                                           |
| Keyboard navigation     | Done. Radio groups with arrow keys for variants, gallery arrows, Esc on every dialog, a skip link and visible focus everywhere (see [Accessibility](docs/QUALITY.md#accessibility)). |
| Analytics               | Done. `track()` in `shared/lib/analytics.ts` sends typed GA4-style events to `window.dataLayer`: view, variant choice, add/remove from cart and wishlist, checkout, share.           |
| PWA                     | Done. Installable (manifest + icons) and works offline after the first visit (service worker, see [Performance](docs/QUALITY.md#performance)).                                       |

## Deployment (Vercel)

1. Push the repository to GitHub and import it in Vercel. The framework is detected as Vite.
2. The build command is `pnpm build` and the output directory is `dist`. No environment variables are required. Mock data is on; open the page with `?demo=off` to see the API data alone.
3. `vercel.json` sets up the API rewrite, an SPA fallback, and immutable caching for hashed assets.

CI (`.github/workflows/ci.yml`) runs formatting, typecheck, lint, tests with coverage, the build, and the E2E tests on every push and pull request.
