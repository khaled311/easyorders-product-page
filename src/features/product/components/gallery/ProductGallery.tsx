import { lazy, memo, Suspense, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import { ArrowIcon, HeartIcon, ShareIcon } from '@/shared/ui/icons'
import type { ProductImage } from '../../model/types'
import { ImageCrossfade } from './ImageCrossfade'

const loadImageViewer = () => import('./ImageViewer')
const ImageViewer = lazy(loadImageViewer)

interface ProductGalleryProps {
  images: ProductImage[]
  activeIndex: number
  onActiveIndexChange: (index: number) => void
  isWishlisted: boolean
  onToggleWishlist: () => void
  onShare: () => void
}

const sideButton =
  'flex size-11 items-center justify-center rounded-md bg-surface text-ink transition-colors hover:bg-chip disabled:opacity-40 lg:size-13 lg:rounded-lg'

export const ProductGallery = memo(function ProductGallery({
  images,
  activeIndex,
  onActiveIndexChange,
  isWishlisted,
  onToggleWishlist,
  onShare,
}: ProductGalleryProps) {
  const frameRef = useRef<HTMLButtonElement>(null)
  // Full-screen viewer: lazy-loaded on first open, then kept mounted for its close animation.
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [viewerMounted, setViewerMounted] = useState(false)
  if (isViewerOpen && !viewerMounted) setViewerMounted(true)
  const count = images.length
  const active = images[activeIndex] ?? images[0]

  const go = (delta: number) => {
    if (count === 0) return
    onActiveIndexChange((activeIndex + delta + count) % count)
  }

  // Track the pointer through a CSS variable — no React re-render on every mouse move.
  const moveZoomOrigin = (event: { clientX: number; clientY: number }) => {
    const frame = frameRef.current
    if (!frame) return
    const rect = frame.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    frame.style.setProperty('--zoom-origin', `${x}% ${y}%`)
  }

  // Arrow keys work from any control inside the gallery (main image, thumbnails, arrows).
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(-1)
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Product images"
      className="flex w-full flex-col gap-5 lg:gap-6"
    >
      <span className="sr-only" aria-live="polite">
        {count > 0 ? `Image ${activeIndex + 1} of ${count}` : 'No images'}
      </span>
      <div className="flex gap-3 lg:gap-8.75">
        <button
          ref={frameRef}
          type="button"
          /*
            Zoom, two ways (README: "zoom on hover/click"):
            - hover (mouse/trackpad): 2x magnifier that follows the pointer, in place;
            - click / tap / Enter: opens the full-screen viewer with its own click-to-zoom.
          */
          aria-label={`${active?.alt ?? 'Product image'} — open full-screen viewer`}
          aria-haspopup="dialog"
          data-testid="gallery-main"
          onPointerMove={moveZoomOrigin}
          onPointerEnter={() => void loadImageViewer()}
          onClick={() => setIsViewerOpen(true)}
          onKeyDown={onKeyDown}
          className="group relative block aspect-458/610 min-w-0 flex-1 cursor-zoom-in overflow-hidden rounded-lg bg-surface"
        >
          <ImageCrossfade
            images={images}
            activeIndex={activeIndex}
            imgClassName="origin-(--zoom-origin,50%_50%) transition-transform duration-300 ease-out"
            activeImgClassName="pointer-fine:group-hover:scale-200"
          />
        </button>

        <div className="flex w-11 shrink-0 flex-col justify-between lg:w-13">
          <div className="flex flex-col gap-5">
            <button
              type="button"
              className={sideButton}
              onClick={onShare}
              aria-label="Share product"
            >
              <ShareIcon />
            </button>
            <button
              type="button"
              className={sideButton}
              onClick={onToggleWishlist}
              aria-pressed={isWishlisted}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <HeartIcon filled={isWishlisted} />
            </button>
          </div>
          <div className="flex flex-col gap-4 lg:gap-5">
            <button
              type="button"
              className={sideButton}
              onClick={() => go(-1)}
              onKeyDown={onKeyDown}
              disabled={count < 2}
              aria-label="Previous image"
            >
              <ArrowIcon />
            </button>
            <button
              type="button"
              className={sideButton}
              onClick={() => go(1)}
              onKeyDown={onKeyDown}
              disabled={count < 2}
              aria-label="Next image"
            >
              <ArrowIcon direction="right" />
            </button>
          </div>
        </div>
      </div>

      {count > 1 && (
        <ul
          aria-label="Choose image"
          className="grid w-full grid-cols-5 gap-[14.7px] lg:w-[calc(100%-87px)] lg:gap-5"
        >
          {images.map((image, index) => (
            <li key={image.src}>
              <button
                type="button"
                onClick={() => onActiveIndexChange(index)}
                onKeyDown={onKeyDown}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === activeIndex}
                className={cn(
                  'isolate block aspect-76/100 w-full overflow-hidden rounded-md bg-surface ring-offset-2 transition lg:rounded-lg',
                  index === activeIndex ? 'ring-2 ring-ink' : 'opacity-80 hover:opacity-100',
                )}
              >
                <img
                  src={image.src}
                  alt=""
                  width={76}
                  height={100}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-contain mix-blend-multiply"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
      {viewerMounted && (
        <Suspense fallback={null}>
          <ImageViewer
            open={isViewerOpen}
            onClose={() => setIsViewerOpen(false)}
            images={images}
            activeIndex={activeIndex}
            onActiveIndexChange={onActiveIndexChange}
          />
        </Suspense>
      )}
    </section>
  )
})
