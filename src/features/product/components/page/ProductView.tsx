import { Fragment, useCallback, useEffect, useState, type ReactNode } from 'react'
import { useCartStore } from '@/features/cart/store/cartStore'
import type { NewCartLine } from '@/features/cart/model/types'
import { useWishlistStore } from '@/features/wishlist/store/wishlistStore'
import { Breadcrumbs } from '@/layout/Breadcrumbs'
import { useDemoContent } from '@/mocks/useDemoContent'
import { Rule } from '@/shared/ui/Rule'
import { notInDemo } from '@/shared/lib/notInDemo'
import { track } from '@/shared/lib/analytics'
import { toast } from '@/shared/store/toastStore'
import { useUiStore } from '@/shared/store/uiStore'
import { useVariantSelection } from '../../hooks/useVariantSelection'
import { liveLineData } from '../../model/cartPricing'
import { priceRange } from '../../model/pricing'
import type { Product, Selection, Variation } from '../../model/types'
import { AddToCartForm, type AddOutcome } from '../purchase/AddToCartForm'
import { ProductDescription } from '../details/ProductDescription'
import { ProductGallery } from '../gallery/ProductGallery'
import { ProductPrice } from '../details/ProductPrice'
import { ProductReviews } from '@/features/reviews/components/ProductReviews'
import { ProductShelf } from '../shelf/ProductShelf'
import { StockStatus } from '../details/StockStatus'
import { VariationSelector } from '../purchase/VariationSelector'

function imageIndexFor(product: Product, variation: string, option: string): number {
  return product.images.findIndex(
    (image) => image.optionRef?.variation === variation && image.optionRef.option === option,
  )
}

/**
 * The cart shows the photo of what was bought: the selected option's image (e.g. the chosen
 * color), not whichever gallery image happened to be on screen.
 */
function imageForSelection(product: Product, selection: Selection, fallbackIndex: number) {
  const optionImage = product.images.find(
    (image) => image.optionRef && selection[image.optionRef.variation] === image.optionRef.option,
  )
  return (optionImage ?? product.images[fallbackIndex] ?? product.images[0])?.src ?? null
}

function focusVariation(variation: Variation) {
  const group = document.querySelector<HTMLElement>(
    `[aria-labelledby="variation-${variation.id}-label"]`,
  )
  group?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  group?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true })
}

/** The loaded product page. Keyed by product id by its parent, so all local state resets per product. */
export function ProductView({ product }: { product: Product }) {
  const state = useVariantSelection(product)
  const { selection, select, isAvailable, variant, missing, price, maxQuantity } = state
  const [showErrors, setShowErrors] = useState(false)
  const [activeImage, setActiveImage] = useState(() => {
    const [first] = product.variations
    const preselected = first ? selection[first.name] : undefined
    return first && preselected ? Math.max(0, imageIndexFor(product, first.name, preselected)) : 0
  })

  // Mock sections behind VITE_DEMO_SECTIONS; undefined when the flag is off.
  const demo = useDemoContent()
  const reviews = product.reviews.length > 0 ? product.reviews : (demo?.reviews ?? [])

  const addItem = useCartStore((store) => store.addItem)
  const syncProductLines = useCartStore((store) => store.syncProductLines)
  const openCart = useUiStore((store) => store.openCart)
  const isWishlisted = useWishlistStore((store) => store.ids.includes(product.id))
  const toggleWishlist = useWishlistStore((store) => store.toggle)

  useEffect(() => {
    track({ name: 'view_item', productId: product.id, price: priceRange(product).min })
  }, [product])

  // A stored cart may hold this product at an old price or a variant that's gone: re-price it
  // from the data we just loaded, so the drawer never disagrees with the page.
  useEffect(() => {
    const { removed, repriced } = syncProductLines(product.id, (variantId) =>
      liveLineData(product, variantId),
    )
    if (removed.length > 0) {
      toast(
        removed.length === 1
          ? 'An item in your cart is no longer available and was removed.'
          : `${removed.length} items in your cart are no longer available and were removed.`,
        { tone: 'info' },
      )
    } else if (repriced.length > 0) {
      toast('Prices in your cart were updated to the current prices.', { tone: 'info' })
    }
  }, [product, syncProductLines])

  const onSelect = useCallback(
    (variation: string, option: string) => {
      select(variation, option)
      track({ name: 'select_variant', productId: product.id, variation, option })
      const index = imageIndexFor(product, variation, option)
      if (index >= 0) setActiveImage(index)
    },
    [product, select],
  )

  // Picking a color's photo in the gallery also selects that color, when it can be selected.
  const onActiveImageChange = useCallback(
    (index: number) => {
      setActiveImage(index)
      const ref = product.images[index]?.optionRef
      if (
        ref &&
        isAvailable(ref.variation, ref.option) &&
        selection[ref.variation] !== ref.option
      ) {
        select(ref.variation, ref.option)
      }
    },
    [product.images, isAvailable, select, selection],
  )

  const hasVariants = product.variants.length > 0
  const isPurchasable = maxQuantity > 0 && !state.isUnavailable

  const addToCart = (quantity: number, intent: 'add' | 'checkout' = 'add'): AddOutcome => {
    const firstMissing = missing[0]
    if (firstMissing) {
      setShowErrors(true)
      focusVariation(firstMissing)
      return 'invalid'
    }
    if (hasVariants && !variant) return 'invalid'

    const item: NewCartLine = {
      productId: product.id,
      variantId: variant?.id ?? null,
      slug: product.slug,
      name: product.name,
      image: imageForSelection(product, selection, activeImage),
      options: product.variations.map((variation) => ({
        label: variation.label,
        value:
          variation.options.find((option) => option.name === selection[variation.name])?.label ??
          '',
      })),
      unitPrice: price.current,
      compareAtPrice: price.compareAt,
      maxQuantity,
    }

    const result = addItem(item, quantity)
    if (result.status === 'rejected' && result.reason === 'max-reached' && intent === 'checkout') {
      // "Checkout Now" with the line already full: nothing to add, but the item is in the
      // cart, so going on to the cart is still what the shopper asked for.
      toast(`This item is already in your cart (limit ${maxQuantity}).`, { tone: 'info' })
      return 'already-in-cart'
    }
    if (result.status === 'rejected') {
      toast(
        result.reason === 'max-reached'
          ? `You already have the maximum (${maxQuantity}) of this item in your cart.`
          : 'This item is currently unavailable.',
        { tone: 'error' },
      )
      return 'failed'
    }

    track({
      name: 'add_to_cart',
      productId: product.id,
      variantId: item.variantId,
      quantity: result.added,
      price: item.unitPrice,
    })
    toast(
      result.status === 'capped'
        ? `Added ${result.added}. You've reached the limit of ${maxQuantity} per item.`
        : `Added to cart${result.added > 1 ? ` (${result.added})` : ''}.`,
      {
        tone: result.status === 'capped' ? 'info' : 'success',
        action: { label: 'View cart', onClick: openCart },
      },
    )
    setShowErrors(false)
    return 'added'
  }

  // Opens the cart only when the item is actually in it: never after a failed add.
  const checkout = (quantity: number) => {
    const outcome = addToCart(quantity, 'checkout')
    if (outcome === 'added' || outcome === 'already-in-cart') openCart()
  }

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url })
        track({ name: 'share', productId: product.id, method: 'native' })
      } else {
        await navigator.clipboard.writeText(url)
        toast('Link copied to clipboard.', { tone: 'success' })
        track({ name: 'share', productId: product.id, method: 'clipboard' })
      }
    } catch (error) {
      if ((error as DOMException)?.name !== 'AbortError')
        toast("Couldn't share this link.", { tone: 'error' })
    }
  }

  const primaryCategory = product.categories[0]

  const viewAll = () => notInDemo('A collection page')
  const sections: { key: string; node: ReactNode }[] = [
    ...(demo
      ? [
          {
            key: 'related',
            node: (
              <ProductShelf title="Related Product" products={demo.related} onViewAll={viewAll} />
            ),
          },
        ]
      : []),
    {
      key: 'reviews',
      node: (
        <ProductReviews
          // Remount when the demo reviews arrive so their initial votes are picked up.
          key={reviews === demo?.reviews ? 'demo' : 'product'}
          reviews={reviews}
          initialHelpfulVotes={reviews === demo?.reviews ? demo.helpfulVotes : undefined}
        />
      ),
    },
    ...(demo
      ? [
          {
            key: 'popular',
            node: (
              <ProductShelf title="Popular this week" products={demo.popular} onViewAll={viewAll} />
            ),
          },
        ]
      : []),
  ]

  return (
    <>
      {/* 24 / 31px below the divider, minus its 1px stroke (0.5px in Figma). */}
      <div className="page-container mt-5.75 lg:mt-7.5">
        <Breadcrumbs
          items={[
            { label: 'Homepage', href: '/' },
            ...(primaryCategory
              ? [{ label: primaryCategory.name, href: `/collections/${primaryCategory.slug}` }]
              : []),
            { label: product.name },
          ]}
        />
      </div>

      <article className="page-container mt-6 flex flex-col gap-14 md:flex-row md:items-start md:gap-8 lg:mt-7.75 lg:justify-between lg:gap-10">
        <div className="w-full md:sticky md:top-6 md:w-[46%] md:shrink-0 lg:w-auto lg:max-w-136.25 lg:flex-1">
          <ProductGallery
            images={product.images}
            activeIndex={activeImage}
            onActiveIndexChange={onActiveImageChange}
            isWishlisted={isWishlisted}
            onToggleWishlist={() => {
              const added = toggleWishlist(product.id)
              track({
                name: added ? 'add_to_wishlist' : 'remove_from_wishlist',
                productId: product.id,
              })
              toast(added ? 'Saved to your wishlist.' : 'Removed from your wishlist.', {
                tone: 'success',
              })
            }}
            onShare={() => void share()}
          />
        </div>

        <div className="flex w-full min-w-0 flex-col gap-6 md:flex-1 lg:max-w-130 lg:gap-7 lg:pt-2.25">
          <header className="flex flex-col gap-7">
            <div className="flex flex-col gap-3.5 lg:gap-5">
              <div className="flex flex-col gap-2 lg:gap-3">
                {/*
                  Figma's eyebrow slot above the title ("John Lewis ANYDAY") carries the
                  product's categories — same style, no extra UI, covers "categories/tags".
                */}
                {product.categories.length > 0 && (
                  <p
                    data-testid="product-categories"
                    className="text-[13px] leading-[1.2] font-medium tracking-[0.01em] text-mute lg:text-base"
                  >
                    <span className="sr-only">Categories: </span>
                    {product.categories.map((category) => category.name).join(' · ')}
                  </p>
                )}
                <h1 className="text-[23px] leading-[1.2] font-semibold tracking-[-0.005em] text-ink-soft lg:text-4xl">
                  {product.name}
                </h1>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <ProductPrice price={price} />
                <StockStatus
                  inStock={isPurchasable}
                  remaining={product.trackStock ? maxQuantity : undefined}
                  reviews={reviews}
                  soldCount={demo?.soldCount}
                />
              </div>
            </div>
            <Rule />
          </header>

          <div className="flex flex-col gap-8 lg:gap-10">
            <ProductDescription html={product.descriptionHtml} />

            {product.variations.map((variation) => (
              <VariationSelector
                key={variation.id}
                variation={variation}
                value={selection[variation.name]}
                onSelect={onSelect}
                isAvailable={isAvailable}
                showError={showErrors && missing.some((item) => item.id === variation.id)}
                aside={
                  variation.name.toLowerCase() === 'size' ? (
                    <button
                      type="button"
                      onClick={() => toast('A size chart isn’t available for this product yet.')}
                      className="text-base leading-[1.2] font-medium whitespace-nowrap text-body underline decoration-from-font [text-underline-position:from-font] hover:text-ink"
                    >
                      View Size Chart
                    </button>
                  ) : undefined
                }
              />
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-9.5 lg:mt-7">
            <AddToCartForm
              maxQuantity={maxQuantity}
              isPurchasable={isPurchasable}
              showQuantity={!product.isQuantityHidden}
              onAdd={addToCart}
              onCheckout={checkout}
            />
            {/* Figma: desktop only (absent from the mobile frame). */}
            <a
              href="#delivery"
              onClick={(event) => {
                event.preventDefault()
                toast(
                  'Delivery in 2–5 business days across Egypt. See the description for details.',
                )
              }}
              className="hidden self-start text-base leading-[1.2] font-medium text-hint underline decoration-from-font [text-underline-position:from-font] hover:text-ink lg:block"
            >
              Delivery T&amp;C
            </a>
          </div>
        </div>
      </article>

      {/* Each section sits 80px (56px mobile) below a divider; the divider's 1px is absorbed. */}
      <div className="page-container mt-14 flex flex-col gap-14 lg:mt-20 lg:gap-20">
        {sections.map(({ key, node }) => (
          <Fragment key={key}>
            <Rule className="-mb-px" />
            {node}
          </Fragment>
        ))}
      </div>
    </>
  )
}
