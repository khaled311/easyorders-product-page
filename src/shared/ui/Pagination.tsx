import { cn } from '@/shared/lib/cn'
import { pageItems } from '@/shared/lib/pagination'
import { ChevronIcon } from './icons'

interface PaginationProps {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  label: string
  className?: string
}

const box =
  'grid size-9 place-items-center rounded-md border text-[11.5px]/[1.6] font-medium lg:size-11 lg:rounded-lg lg:text-sm/[1.6]'

/** Page buttons as drawn in the reviews design: 1 2 … 19 › (36px mobile, 44px desktop). */
export function Pagination({ page, pageCount, onPageChange, label, className }: PaginationProps) {
  if (pageCount <= 1) return null
  const arrow = cn(
    box,
    'border-transparent text-ink hover:border-track focus-visible:outline-2 focus-visible:outline-ink',
  )

  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center justify-center gap-1.5 lg:gap-2">
        {page > 1 && (
          <li>
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => onPageChange(page - 1)}
              className={arrow}
            >
              <ChevronIcon direction="left" className="size-5 lg:size-6" />
            </button>
          </li>
        )}
        {pageItems(page, pageCount).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} aria-hidden className={cn(box, 'border-track text-hint')}>
              ...
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPageChange(item)}
                className={cn(
                  box,
                  'focus-visible:outline-2 focus-visible:outline-ink',
                  item === page
                    ? 'border-ink-muted bg-white text-ink'
                    : 'border-track text-hint hover:border-ink-muted hover:text-ink',
                )}
              >
                {item}
              </button>
            </li>
          ),
        )}
        {page < pageCount && (
          <li>
            <button
              type="button"
              aria-label="Next page"
              onClick={() => onPageChange(page + 1)}
              className={arrow}
            >
              <ChevronIcon className="size-5 lg:size-6" />
            </button>
          </li>
        )}
      </ul>
    </nav>
  )
}
