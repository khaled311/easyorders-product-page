import { useId } from 'react'
import { CloseIcon } from '@/shared/ui/icons'
import { Modal } from '@/shared/ui/Modal'
import { Button } from '@/shared/ui/Button'
import { NO_FILTERS, type ReviewFilters } from '../model/reviews'
import { ReviewFiltersPanel } from './ReviewFiltersPanel'

interface ReviewFiltersSheetProps {
  open: boolean
  onClose: () => void
  filters: ReviewFilters
  onChange: (filters: ReviewFilters) => void
  resultCount: number
}

/**
 * Mobile counterpart of the desktop "Reviews Filter" sidebar (the mobile design only shows the
 * filter button). Lazy-loaded on first open. Filters apply live; the footer shows the result.
 */
export default function ReviewFiltersSheet({
  open,
  onClose,
  filters,
  onChange,
  resultCount,
}: ReviewFiltersSheetProps) {
  const titleId = useId()
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      backdropClassName="fixed inset-0 bg-ink/40 transition-opacity duration-300 ease-out group-data-closed/modal:opacity-0"
      className="flex items-end"
    >
      <div className="flex max-h-[85dvh] w-full flex-col rounded-t-2xl bg-white transition duration-300 ease-out group-data-closed/modal:translate-y-full">
        <header className="flex items-center justify-between px-5 pt-5 pb-4">
          <h2 id={titleId} className="text-xl/[1.4] font-semibold tracking-[-0.2px] text-ink-soft">
            Reviews Filter
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="grid size-10 place-items-center rounded-lg bg-surface text-ink hover:bg-chip"
          >
            <CloseIcon aria-hidden className="size-5" />
          </button>
        </header>
        <div className="overflow-y-auto px-5 pb-6">
          <ReviewFiltersPanel filters={filters} onChange={onChange} />
        </div>
        <footer className="flex gap-3 border-t border-line px-5 py-4">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onChange({ ...filters, ratings: NO_FILTERS.ratings, topics: [] })}
          >
            Clear
          </Button>
          <Button className="flex-1" onClick={onClose}>
            Show {resultCount} {resultCount === 1 ? 'review' : 'reviews'}
          </Button>
        </footer>
      </div>
    </Modal>
  )
}
