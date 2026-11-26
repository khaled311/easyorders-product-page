import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import { Modal } from '@/shared/ui/Modal'
import { ArrowIcon, CloseIcon } from '@/shared/ui/icons'
import type { ProductImage } from '../../model/types'
import { ImageCrossfade } from './ImageCrossfade'

interface ImageViewerProps {
  open: boolean
  onClose: () => void
  images: ProductImage[]
  activeIndex: number
  onActiveIndexChange: (index: number) => void
}

const SWIPE_THRESHOLD = 50

const controlButton =
  'flex size-11 items-center justify-center rounded-lg bg-white text-ink shadow-sm transition-colors hover:bg-chip disabled:opacity-40 lg:size-13'

/**
 * Full-screen image viewer, opened by clicking the gallery image ("zoom on click").
 * - Click / tap the photo to zoom 2.5x at that point; move the pointer (or drag) to pan.
 * - ← / → keys, on-screen arrows, thumbnails, or a horizontal swipe change the image.
 * - Esc, the close button or the backdrop closes it (native <dialog> via Modal: inert page,
 *   focus returned on close, scroll lock).
 * Lazy-loaded with the gallery's first click, so it costs nothing on page load.
 */
export default function ImageViewer({
  open,
  onClose,
  images,
  activeIndex,
  onActiveIndexChange,
}: ImageViewerProps) {
  const titleId = useId()
  const stageRef = useRef<HTMLButtonElement>(null)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  // Zoom belongs to one image: switching images resets it without an effect.
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null)
  const isZoomed = zoomedIndex === activeIndex
  const count = images.length

  const go = (delta: number) => {
    if (count < 2) return
    onActiveIndexChange((activeIndex + delta + count) % count)
  }

  const setOrigin = (event: { clientX: number; clientY: number }) => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100))
    const y = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100))
    stage.style.setProperty('--viewer-origin', `${x}% ${y}%`)
  }

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY }
    swiped.current = false
  }

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    // Mouse: pan whenever zoomed. Touch/pen: pan while dragging a zoomed image.
    if (isZoomed && (event.pointerType === 'mouse' || pointerStart.current)) setOrigin(event)
  }

  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start || isZoomed) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true
      go(dx < 0 ? 1 : -1)
    }
  }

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
    // onKeyDown sits on the dialog itself, so arrows work wherever focus is inside it.
    <Modal
      open={open}
      onClose={onClose}
      onKeyDown={onKeyDown}
      labelledBy={titleId}
      backdropClassName="fixed inset-0 bg-ink/60 transition-opacity duration-300 ease-out group-data-closed/modal:opacity-0"
    >
      <div className="fixed inset-0 flex flex-col bg-surface transition duration-300 ease-out group-data-closed/modal:scale-[0.98] group-data-closed/modal:opacity-0">
        <h2 id={titleId} className="sr-only">
          Product image viewer
        </h2>

        <header className="flex items-center justify-between px-5 py-4 lg:px-8">
          <p className="text-base leading-[1.6] font-medium text-ink" aria-live="polite">
            {activeIndex + 1} / {count}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            className={controlButton}
          >
            <CloseIcon className="size-5" strokeWidth={1.5} aria-hidden />
          </button>
        </header>

        <div className="relative flex min-h-0 flex-1 items-center justify-center px-5 lg:px-24">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={count < 2}
            aria-label="Previous image"
            className={cn(controlButton, 'absolute left-5 z-10 hidden md:flex lg:left-8')}
          >
            <ArrowIcon />
          </button>

          <button
            ref={stageRef}
            type="button"
            // Focus lands on the photo when the viewer opens, so ←/→ and Enter work immediately.
            data-autofocus
            aria-label={isZoomed ? 'Zoom out' : 'Zoom in'}
            aria-pressed={isZoomed}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (pointerStart.current = null)}
            onClick={(event) => {
              if (swiped.current) return
              if (event.detail > 0) setOrigin(event)
              else stageRef.current?.style.setProperty('--viewer-origin', '50% 50%')
              setZoomedIndex(isZoomed ? null : activeIndex)
            }}
            className={cn(
              'relative isolate size-full max-w-275 touch-none overflow-hidden bg-surface select-none',
              isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in',
            )}
          >
            <ImageCrossfade
              images={images}
              activeIndex={activeIndex}
              withAlt
              imgClassName="origin-(--viewer-origin,50%_50%) transition-transform duration-300 ease-out"
              activeImgClassName={isZoomed ? 'scale-[2.5]' : undefined}
            />
          </button>

          <button
            type="button"
            onClick={() => go(1)}
            disabled={count < 2}
            aria-label="Next image"
            className={cn(controlButton, 'absolute right-5 z-10 hidden md:flex lg:right-8')}
          >
            <ArrowIcon direction="right" />
          </button>
        </div>

        {count > 1 && (
          <ul aria-label="Choose image" className="flex justify-center gap-3 px-5 py-5">
            {images.map((image, index) => (
              <li key={image.src}>
                <button
                  type="button"
                  onClick={() => onActiveIndexChange(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-current={index === activeIndex}
                  className={cn(
                    'isolate block aspect-76/100 w-12 overflow-hidden rounded-md bg-white ring-offset-2 ring-offset-surface transition lg:w-15',
                    index === activeIndex ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100',
                  )}
                >
                  <img
                    src={image.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-contain mix-blend-multiply"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
