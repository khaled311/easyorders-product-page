import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { CheckboxIcon, ChevronIcon, RoundedStarIcon } from '@/shared/ui/icons'
import { Rule } from '@/shared/ui/Rule'
import {
  RATING_LEVELS,
  REVIEW_TOPICS,
  toggleValue,
  type RatingLevel,
  type ReviewFilters,
} from '../model/reviews'

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)
  const listId = useId()
  return (
    // The visible title is the collapse toggle; `<legend>` gives the group its name (and is
    // kept out of layout, where legends render inconsistently across browsers).
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="sr-only">{title}</legend>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className="flex h-5.5 w-full items-center justify-between text-base/[1.4] font-semibold tracking-[-0.2px] text-ink"
      >
        {title}
        <ChevronIcon
          direction={open ? 'up' : 'down'}
          className="size-3 [stroke-width:3] text-ink-deep"
        />
      </button>
      <div id={listId} hidden={!open} className="flex flex-col gap-3">
        {children}
      </div>
    </fieldset>
  )
}

function Option({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: () => void
  children: ReactNode
}) {
  return (
    <label className="group flex h-6.5 cursor-pointer items-center gap-2 text-base/[1.6] font-semibold text-meta">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <CheckboxIcon
        checked={checked}
        className="size-6 shrink-0 rounded-xs peer-focus-visible:outline-2 peer-focus-visible:outline-ink"
      />
      <span className={cn('flex items-center gap-1', checked && 'text-ink')}>{children}</span>
    </label>
  )
}

interface ReviewFiltersPanelProps {
  filters: ReviewFilters
  onChange: (filters: ReviewFilters) => void
}

/** "Rating" and "Review Topics" checkboxes. Used in the desktop sidebar and the mobile sheet. */
export function ReviewFiltersPanel({ filters, onChange }: ReviewFiltersPanelProps) {
  const toggleRating = (level: RatingLevel) =>
    onChange({ ...filters, ratings: toggleValue(filters.ratings, level) })
  const toggleTopic = (topic: string) =>
    onChange({ ...filters, topics: toggleValue(filters.topics, topic) })

  return (
    <div className="flex flex-col gap-6">
      <FilterGroup title="Rating">
        {RATING_LEVELS.map((level) => (
          <Option
            key={level}
            checked={filters.ratings.includes(level)}
            onChange={() => toggleRating(level)}
          >
            <RoundedStarIcon className="size-4.5 text-star" />
            <span className="sr-only">{`${level} ${level === 1 ? 'star' : 'stars'}`}</span>
            <span aria-hidden>{level}</span>
          </Option>
        ))}
      </FilterGroup>
      <Rule className="-mb-px" />
      <FilterGroup title="Review Topics">
        {REVIEW_TOPICS.map((topic) => (
          <Option
            key={topic}
            checked={filters.topics.includes(topic)}
            onChange={() => toggleTopic(topic)}
          >
            {topic}
          </Option>
        ))}
      </FilterGroup>
    </div>
  )
}
