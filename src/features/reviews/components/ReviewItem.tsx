import { cn } from '@/shared/lib/cn'
import { DislikeIcon, LikeIcon } from '@/shared/ui/icons'
import type { Review } from '@/features/product/model/types'
import { StarRating } from './StarRating'

export type Vote = 'up' | 'down'

const dayFormatter = new Intl.DateTimeFormat('en', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})
const timeFormatter = new Intl.DateTimeFormat('en', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

/** "July 2, 2020 03:29 PM", as in the design. */
function formatReviewDate(value: string): string | null {
  const time = Date.parse(value)
  if (Number.isNaN(time)) return null
  return `${dayFormatter.format(time)} ${timeFormatter.format(time)}`
}

function Avatar({ name, src }: { name: string; src?: string | undefined }) {
  const className = 'size-6 shrink-0 rounded-full lg:size-8'
  if (src)
    return <img src={src} alt="" width={32} height={32} loading="lazy" className={className} />
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
  return (
    <span
      aria-hidden
      className={cn(
        className,
        'grid place-items-center bg-chip text-[10px] font-semibold text-ink-soft lg:text-xs',
      )}
    >
      {initials}
    </span>
  )
}

const voteButton =
  'flex h-8 items-center justify-center rounded-md border border-track transition-colors hover:border-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:h-12.5 lg:rounded-lg'

interface ReviewItemProps {
  review: Review
  vote: Vote | undefined
  onVote: (vote: Vote) => void
}

export function ReviewItem({ review, vote, onVote }: ReviewItemProps) {
  const date = formatReviewDate(review.createdAt)
  const helpful = (review.helpfulCount ?? 0) + (vote === 'up' ? 1 : 0)

  return (
    <article className="flex flex-col gap-3 pr-2 lg:gap-4 lg:pr-0">
      <StarRating rating={review.rating} />
      <div className="flex flex-col gap-4 lg:gap-6">
        {(review.comment || date) && (
          <div className="flex flex-col gap-0.5 lg:gap-1">
            {review.comment && (
              <p className="text-sm/[1.4] font-semibold tracking-[-0.2px] text-ink lg:text-lg/[1.4]">
                {review.comment}
              </p>
            )}
            {date && (
              <time
                dateTime={review.createdAt}
                className="text-xs/[1.6] text-meta lg:text-base/[1.6]"
              >
                {date}
              </time>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-4 lg:items-end">
          <p className="flex min-w-0 items-center gap-2 lg:gap-3">
            <Avatar name={review.author} src={review.avatarUrl} />
            <span className="truncate text-xs/[1.6] font-medium text-ink-deep lg:text-base/[1.6]">
              {review.author}
            </span>
          </p>
          {/* 50px buttons on desktop, bottom-aligned with the 32px author row as in the design. */}
          <div className="flex shrink-0 gap-2 lg:-mt-4.5 lg:gap-4">
            <button
              type="button"
              aria-pressed={vote === 'up'}
              aria-label={`Helpful (${helpful})`}
              onClick={() => onVote('up')}
              className={cn(voteButton, 'gap-1 px-2.25 lg:min-w-20 lg:gap-2 lg:px-2.75')}
            >
              <LikeIcon
                filled={vote === 'up'}
                className={cn(
                  'size-5 [stroke-width:1.8] lg:size-6 lg:[stroke-width:1.5]',
                  vote === 'up' ? 'text-helpful lg:text-ink' : 'text-ink-deep',
                )}
              />
              <span aria-hidden className="text-xs/[1.6] text-ink-deep lg:text-base/[1.6]">
                {helpful}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={vote === 'down'}
              aria-label="Not helpful"
              onClick={() => onVote('down')}
              className={cn(
                voteButton,
                'w-8 lg:w-12',
                vote === 'down' && 'border-ink-muted bg-chip',
              )}
            >
              <DislikeIcon className="size-5 [stroke-width:1.8] text-ink-deep lg:size-6 lg:[stroke-width:1.5]" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
