import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { FilterIcon, MessageIcon } from '@/shared/ui/icons'
import { Pagination } from '@/shared/ui/Pagination'
import { DashedBox, Rule } from '@/shared/ui/Rule'
import {
  countActiveFilters,
  filterReviews,
  NO_FILTERS,
  REVIEW_TABS,
  summarizeReviews,
  type ReviewFilters,
} from '../model/reviews'
import { hasReviewParams, parseReviewParams, writeReviewParams } from '../model/reviewsUrl'
import type { Review } from '@/features/product/model/types'
import { RatingSummary } from './RatingSummary'
import { ReviewFiltersPanel } from './ReviewFiltersPanel'
import { ReviewItem, type Vote } from './ReviewItem'

const ReviewFiltersSheet = lazy(() => import('./ReviewFiltersSheet'))

export const REVIEWS_PER_PAGE = 4

interface ProductReviewsProps {
  reviews: Review[]
  /** Review ids the shopper already marked as helpful. */
  initialHelpfulVotes?: string[]
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <DashedBox className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <MessageIcon aria-hidden className="size-8 text-mute" strokeWidth={1.5} />
      {children}
    </DashedBox>
  )
}

export function ProductReviews({ reviews, initialHelpfulVotes = [] }: ProductReviewsProps) {
  // Filters and page start from the URL, so a shared link opens the same filtered view.
  const [initial] = useState(() => parseReviewParams(window.location.search))
  const [filters, setFilters] = useState<ReviewFilters>(initial.filters)
  const [page, setPage] = useState(initial.page)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetLoaded, setSheetLoaded] = useState(false)
  const [votes, setVotes] = useState<Record<string, Vote>>(() =>
    Object.fromEntries(initialHelpfulVotes.map((id) => [id, 'up' as const])),
  )
  const listHeadingRef = useRef<HTMLHeadingElement>(null)
  const sectionRef = useRef<HTMLElement>(null)

  const summary = useMemo(() => summarizeReviews(reviews), [reviews])
  const filtered = useMemo(() => filterReviews(reviews, filters), [reviews, filters])
  const pageCount = Math.max(1, Math.ceil(filtered.length / REVIEWS_PER_PAGE))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice(
    (currentPage - 1) * REVIEWS_PER_PAGE,
    currentPage * REVIEWS_PER_PAGE,
  )
  const activeFilters = countActiveFilters(filters)
  const hasReviews = reviews.length > 0

  // Keep the URL in step with the view. `replaceState`, so filtering doesn't fill the back button.
  // Skipped while there are no reviews yet, so a shared page number isn't dropped before they load.
  useEffect(() => {
    if (!hasReviews) return
    const { pathname, search, hash } = window.location
    const next = writeReviewParams(search, { filters, page: currentPage })
    if (next !== search)
      window.history.replaceState(window.history.state, '', pathname + next + hash)
  }, [hasReviews, filters, currentPage])

  // A shared filtered link opens on the reviews, not the top of the page.
  useEffect(() => {
    if (hasReviews && hasReviewParams(window.location.search)) {
      sectionRef.current?.scrollIntoView({ block: 'start' })
    }
  }, [hasReviews])

  const updateFilters = (next: ReviewFilters) => {
    setFilters(next)
    setPage(1)
  }

  const goToPage = (next: number) => {
    setPage(next)
    const heading = listHeadingRef.current
    if (heading && heading.getBoundingClientRect().top < 0) {
      heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const vote = (id: string, value: Vote) =>
    setVotes((current) => {
      const next = { ...current }
      if (next[id] === value) delete next[id]
      else next[id] = value
      return next
    })

  const openSheet = () => {
    setSheetLoaded(true)
    setSheetOpen(true)
  }

  return (
    <section ref={sectionRef} aria-labelledby="reviews-title" className="scroll-mt-4">
      <div className="flex flex-col gap-4 lg:gap-6">
        <h2
          id="reviews-title"
          className="text-2xl/[1.4] font-semibold tracking-[-0.2px] text-ink lg:-mt-1.5 lg:text-[28px]/[1.2] lg:tracking-normal"
        >
          Product Reviews
        </h2>

        {reviews.length === 0 ? (
          <EmptyState>
            <p className="text-lg font-semibold text-ink-soft">No reviews yet</p>
            <p className="max-w-sm text-sm text-subtle">
              Reviews from verified buyers will appear here once this product receives its first
              one.
            </p>
          </EmptyState>
        ) : (
          <RatingSummary summary={summary} />
        )}
      </div>

      {reviews.length > 0 && (
        <>
          <div className="mt-6 flex items-start lg:justify-between lg:gap-10">
            <DashedBox
              color="var(--color-filter-line)"
              className="hidden w-69.5 shrink-0 p-6 lg:block"
            >
              <h3 className="text-xl/[1.4] font-semibold tracking-[-0.2px] text-ink-soft">
                Reviews Filter
              </h3>
              <Rule className="mt-4 mb-5.75" />
              <ReviewFiltersPanel filters={filters} onChange={updateFilters} />
            </DashedBox>

            <div className="min-w-0 flex-1 lg:max-w-220.5">
              <div className="flex flex-col gap-4">
                <h3
                  ref={listHeadingRef}
                  className="scroll-mt-4 text-base/[1.4] font-semibold tracking-[-0.2px] text-ink lg:text-xl/[1.4] lg:text-ink-soft"
                >
                  Review Lists
                </h3>
                <div className="flex items-start justify-between gap-4">
                  <fieldset className="flex min-w-0 flex-1 flex-wrap gap-2 lg:flex-none lg:flex-nowrap lg:gap-3">
                    <legend className="sr-only">Show</legend>
                    {REVIEW_TABS.map((tab) => {
                      const active = filters.tab === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateFilters({ ...filters, tab: tab.id })}
                          className={cn(
                            // Figma's padding minus the 1px border (Figma strokes don't take up space).
                            'h-8 rounded-md border px-2.25 text-xs/[1.6] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:h-10.5 lg:rounded-lg lg:px-3.75 lg:text-sm/[1.6]',
                            active
                              ? 'border-ink-muted bg-chip text-ink lg:px-4.75'
                              : 'border-track text-ink-deep hover:border-ink-muted lg:border-line lg:text-ink',
                          )}
                        >
                          {tab.label}
                        </button>
                      )
                    })}
                  </fieldset>
                  <button
                    type="button"
                    onClick={openSheet}
                    onPointerEnter={() => setSheetLoaded(true)}
                    aria-label={
                      activeFilters ? `Filter reviews (${activeFilters} active)` : 'Filter reviews'
                    }
                    className="relative grid size-8 shrink-0 place-items-center rounded-lg border border-track text-ink-deep hover:border-ink-muted lg:hidden"
                  >
                    <FilterIcon className="size-5" />
                    {activeFilters > 0 && (
                      <span
                        aria-hidden
                        className="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-white bg-ink"
                      />
                    )}
                  </button>
                </div>
              </div>

              {visible.length === 0 ? (
                <div className="mt-8 lg:mt-8.5">
                  <EmptyState>
                    <p className="text-lg font-semibold text-ink-soft">
                      No reviews match these filters
                    </p>
                    <button
                      type="button"
                      onClick={() => updateFilters(NO_FILTERS)}
                      className="text-base font-medium text-body underline decoration-from-font [text-underline-position:from-font] hover:text-ink"
                    >
                      Clear filters
                    </button>
                  </EmptyState>
                </div>
              ) : (
                <ul aria-label="Reviews" className="mt-8 lg:mt-8.5">
                  {visible.map((review, index) => (
                    <li key={review.id}>
                      {index > 0 && (
                        <>
                          <hr className="mt-6 mb-5.75 border-track lg:hidden" />
                          <Rule className="mt-8 mb-7.75 hidden lg:block" />
                        </>
                      )}
                      <ReviewItem
                        review={review}
                        vote={votes[review.id]}
                        onVote={(value) => vote(review.id, value)}
                      />
                    </li>
                  ))}
                </ul>
              )}
              {/* Under the review list, centred on it (Figma), not on the whole section. */}
              <Pagination
                label="Review pages"
                page={currentPage}
                pageCount={pageCount}
                onPageChange={goToPage}
                className="mt-9 lg:mt-8"
              />
            </div>
          </div>

          {sheetLoaded && (
            <Suspense fallback={null}>
              <ReviewFiltersSheet
                open={sheetOpen}
                onClose={() => setSheetOpen(false)}
                filters={filters}
                onChange={updateFilters}
                resultCount={filtered.length}
              />
            </Suspense>
          )}
        </>
      )}
    </section>
  )
}
