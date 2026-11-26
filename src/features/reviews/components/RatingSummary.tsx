import { env } from '@/config/env'
import { cn } from '@/shared/lib/cn'
import { RoundedStarIcon } from '@/shared/ui/icons'
import { DashedBox } from '@/shared/ui/Rule'
import { formatReviewCount, RATING_LEVELS, type ReviewSummary } from '../model/reviews'
import { StarRating } from './StarRating'

/**
 * Ring around the average, drawn like Figma's arc ellipse: a track and an arc that starts at
 * 3 o'clock and runs clockwise. Mobile and desktop use different ring thicknesses (14% / 10%
 * of the radius), so each gets its own SVG.
 */
function RatingRing({ average }: { average: number }) {
  const share = Math.min(1, Math.max(0, average / 5))
  const ring = (size: number, thickness: number, className: string) => {
    const radius = size / 2 - thickness / 2
    const length = 2 * Math.PI * radius
    return (
      <svg
        aria-hidden
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={cn('absolute inset-0', className)}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={thickness}
          className="stroke-track"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={thickness}
          strokeDasharray={`${share * length} ${length}`}
          className="stroke-star"
        />
      </svg>
    )
  }

  return (
    <div className="relative grid size-16 shrink-0 place-items-center lg:size-21">
      {ring(64, 4.48, 'lg:hidden')}
      {ring(84, 4.2, 'hidden lg:block')}
      <span className="relative text-lg/[1.4] font-semibold tracking-[-0.2px] text-ink-deep lg:text-xl/[1.4] lg:tracking-normal">
        {average.toFixed(1)}
      </span>
    </div>
  )
}

/** The "Product Reviews" summary box: average, star row, review count and the 5 → 1 breakdown. */
export function RatingSummary({ summary }: { summary: ReviewSummary }) {
  const { average, total, distribution } = summary

  return (
    <DashedBox
      radius={[4, 8]}
      className="flex flex-col gap-6 py-4 pr-5.75 pl-4.25 lg:flex-row lg:items-start lg:gap-30 lg:p-6"
    >
      <div className="flex shrink-0 items-center gap-4 lg:w-57">
        <RatingRing average={average} />
        <div className="flex flex-col gap-1 lg:gap-2">
          <StarRating rating={average} />
          <p className="text-xs/[1.6] font-medium text-ink-deep lg:text-base/[1.6] lg:font-normal lg:text-body">
            from {formatReviewCount(total, env.locale)} reviews
          </p>
        </div>
      </div>

      <ul aria-label="Rating breakdown" className="flex min-w-0 flex-1 flex-col gap-3">
        {RATING_LEVELS.map((level) => {
          const count = distribution[level]
          const share = total ? count / total : 0
          return (
            <li key={level} className="flex h-4.25 items-center lg:h-6.5">
              <span className="flex w-10 shrink-0 items-center text-xs/[1.6] font-medium text-ink-deep lg:w-auto lg:gap-1 lg:text-base/[1.6]">
                <span className="sr-only">{`${level} ${level === 1 ? 'star' : 'stars'}: ${count} ${count === 1 ? 'review' : 'reviews'}`}</span>
                <span aria-hidden>{level.toFixed(1)}</span>
                <RoundedStarIcon className="size-4 text-star lg:size-5" />
              </span>
              <span
                aria-hidden
                className="relative mx-3 h-2 flex-1 overflow-hidden bg-track lg:mx-6 lg:rounded-lg"
              >
                <span
                  className="absolute inset-y-0 left-0 bg-ink-soft lg:rounded-lg"
                  style={{ width: `${share * 100}%` }}
                />
              </span>
              <span
                aria-hidden
                className="-ml-2.25 w-9.75 shrink-0 text-right text-xs/[1.6] font-medium text-ink-deep lg:ml-0 lg:text-left lg:text-base/[1.6]"
              >
                {count}
              </span>
            </li>
          )
        })}
      </ul>
    </DashedBox>
  )
}
