import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { sanitizeRichText } from '@/shared/lib/sanitize'
import { cn } from '@/shared/lib/cn'

const COLLAPSE_THRESHOLD = 280 // characters of plain text before we clamp
let measureContext: CanvasRenderingContext2D | null | undefined

/** Width of `text` in the box's font. */
function textWidth(text: string, box: HTMLElement): number {
  measureContext ??= document.createElement('canvas').getContext('2d')
  if (!measureContext) return 0
  measureContext.font = getComputedStyle(box).font
  return measureContext.measureText(text).width
}

/** Where "See More" sits on the last visible line, relative to the text box. */
interface Spot {
  left: number
  top: number
  /** No room after the text: the button covers the end of the line instead (with "…"). */
  covering: boolean
}

/**
 * Finds the end of the last visible line in a clamped box. Lines past the clamp are still laid
 * out (just hidden), so only text rects that end inside the box count.
 */
function findSpot(box: HTMLElement, buttonWidth: number): Spot | null {
  const boxRect = box.getBoundingClientRect()
  const bottom = boxRect.top + box.clientHeight + 1
  const range = document.createRange()
  if (typeof range.getClientRects !== 'function') return null // no layout (jsdom)
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  let last: DOMRect | null = null
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    range.selectNodeContents(node)
    for (const rect of range.getClientRects()) {
      if (rect.width > 0 && rect.bottom <= bottom) last = rect
    }
  }
  if (!last) return null
  // The clamp draws "…" right after the last word; "See More" follows it after a space, like
  // "phaenomenon. See More...." in Figma.
  const left = last.right - boxRect.left + textWidth('… ', box)
  const fits = left + buttonWidth <= box.clientWidth
  return {
    left: fits ? left : box.clientWidth - buttonWidth,
    top: last.top - boxRect.top,
    covering: !fits,
  }
}

export function ProductDescription({ html }: { html: string }) {
  const [expanded, setExpanded] = useState(false)
  const contentId = useId()
  const clean = useMemo(() => sanitizeRichText(html), [html])
  const isLong = useMemo(() => clean.replace(/<[^>]+>/g, '').length > COLLAPSE_THRESHOLD, [clean])
  const boxRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [spot, setSpot] = useState<Spot | null>(null)

  // Collapsed: four lines, with "See More" on the fourth right after the text, as in Figma.
  // Measured after layout (and again on resize and once the font has loaded). A new product
  // remounts the page (ProductView is keyed by product id), so the html never changes in place.
  const collapsed = isLong && !expanded
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!collapsed || !box) return
    const place = () => setSpot(findSpot(box, buttonRef.current?.offsetWidth ?? 0))
    place()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place)
    observer?.observe(box)
    void document.fonts?.ready.then(place)
    return () => observer?.disconnect()
  }, [collapsed])

  if (!clean) return null

  const inline = collapsed && spot !== null

  return (
    // Keyed by the content, so a different description is measured from scratch.
    <section key={clean} className="flex flex-col gap-2.5" aria-labelledby={`${contentId}-title`}>
      <h2
        id={`${contentId}-title`}
        className="text-lg leading-[1.2] font-bold text-ink-soft lg:text-xl"
      >
        Description:
      </h2>
      <div className="relative flex flex-col">
        <div
          ref={boxRef}
          id={contentId}
          className={cn(
            'rich-text text-sm leading-[1.3] text-subtle lg:text-base',
            collapsed && 'line-clamp-4',
          )}
          // Sanitized with DOMPurify (allow-list of formatting tags only).
          dangerouslySetInnerHTML={{ __html: clean }}
        />
        {isLong && (
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded((value) => !value)}
            style={inline ? { left: spot.left, top: spot.top } : undefined}
            className={cn(
              'self-start text-sm leading-[1.3] font-medium whitespace-nowrap text-black hover:underline lg:text-base',
              inline && 'absolute',
              inline && spot.covering && 'bg-white ps-1',
            )}
          >
            {expanded ? 'See Less' : `${inline && spot.covering ? '… ' : ''}See More....`}
          </button>
        )}
      </div>
    </section>
  )
}
