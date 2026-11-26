# Architecture

[← Back to the README](../README.md)

## Data flow

```
EasyOrders API ──► zod schema ──► mapper ──► Product (domain model) ──► components
 (raw JSON)       (validates)    (normalises)   (what the UI depends on)
```

- **The API boundary is validated at runtime.** If the payload has an unexpected shape, the page shows a clear error instead of rendering `undefined`. The schema uses `zod/mini` to keep it to a few KB.
- **Components never see the raw API shape.** The mapper turns `sale_price: 0` into "no sale", `null` arrays into `[]`, `variation_props` into `{ color: 'brown', size: '40' }`, removes duplicate categories, and builds the gallery from `thumb + images + color photos`. If the API changes, only one file changes.
- **Pricing and variant logic are pure functions** in `features/product/model`. They are framework-free and unit-tested directly.

## State management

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

## Components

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

## API and CORS

The browser always calls the same origin (`/api/v1/products/slug/clear-theme/<slug>?join=reviews`):

- **Development:** the Vite proxy forwards `/api` to `https://api.easy-orders.net`.
- **Production:** `vercel.json` rewrites `/api/*` to the API (the same can be done with Netlify `_redirects` or an nginx `proxy_pass`).

So CORS never affects the app, and the API origin can be changed without a rebuild.
