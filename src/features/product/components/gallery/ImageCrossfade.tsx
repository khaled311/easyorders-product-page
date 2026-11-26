import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import type { ProductImage } from '../../model/types'

interface ImageCrossfadeProps {
  images: ProductImage[]
  activeIndex: number
  /** Classes for every <img> (fit, transform-origin, transitions). */
  imgClassName?: string
  /** Extra classes for the visible <img> only (e.g. zoom). */
  activeImgClassName?: string | undefined
  /** Give the visible image its alt text (when it isn't already labelled by its container). */
  withAlt?: boolean
}

/**
 * Flash-free image switching, shared by the gallery and the full-screen viewer.
 *
 * Every image has its own stacked layer, so nothing remounts. Switching only changes opacity:
 * the outgoing layer stays fully opaque underneath while the incoming one fades in on top, so
 * the background never shows through.
 *
 * A layer only gets its <img> once it's needed: the active image, its neighbours (so the
 * arrows always land on a loaded photo) and any image shown before. Hidden layers don't
 * download every photo up front. Layers once loaded stay loaded, so going back never flashes.
 *
 * Each layer is opaque (#F2F2F2 + photo) and `isolate`d, so the photo's `multiply` blend (which
 * turns the photos' white background into the design's #F2F2F2) mixes only with its own layer,
 * never with the image underneath.
 */
export function ImageCrossfade({
  images,
  activeIndex,
  imgClassName,
  activeImgClassName,
  withAlt = false,
}: ImageCrossfadeProps) {
  // The outgoing image, derived during render (no effect, no extra paint).
  const [layers, setLayers] = useState({ current: activeIndex, previous: -1 })
  if (layers.current !== activeIndex) setLayers({ current: activeIndex, previous: layers.current })

  // Indexes whose photo may load: grows as the shopper moves through the gallery.
  const [loadable, setLoadable] = useState(() => neighbours(activeIndex, images.length))
  const wanted = neighbours(activeIndex, images.length)
  if ([...wanted].some((index) => !loadable.has(index))) {
    setLoadable(new Set([...loadable, ...wanted]))
  }

  return images.map((image, index) => {
    const isActive = index === activeIndex
    const isOutgoing = index === layers.previous && !isActive
    return (
      <div
        key={image.src}
        aria-hidden={!isActive}
        data-active={isActive || undefined}
        className={cn(
          'absolute inset-0 isolate bg-surface',
          // A keyframe animation (not a transition) restarts every time a layer becomes active,
          // so switching back to the image that's still underneath also fades instead of cutting.
          // The first image on page load appears without animating.
          isActive && (layers.previous === -1 ? 'z-20 opacity-100' : 'z-20 animate-crossfade'),
          isOutgoing && 'z-10 opacity-100',
          !isActive && !isOutgoing && 'opacity-0',
        )}
      >
        {loadable.has(index) && (
          <img
            src={image.src}
            alt={withAlt && isActive ? image.alt : ''}
            width={458}
            height={610}
            fetchPriority={isActive ? 'high' : 'low'}
            decoding="async"
            draggable={false}
            className={cn(
              'size-full object-contain mix-blend-multiply select-none',
              imgClassName,
              isActive && activeImgClassName,
            )}
          />
        )}
      </div>
    )
  })
}

/** The image at `index` and the ones either side of it (wrapping around, like the arrows). */
function neighbours(index: number, count: number): Set<number> {
  if (count === 0) return new Set()
  return new Set([index, (index + 1) % count, (index - 1 + count) % count])
}
