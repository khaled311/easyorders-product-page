import { memo, useRef, type KeyboardEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import type { Variation, VariationOption } from '../../model/types'

interface VariationSelectorProps {
  variation: Variation
  value: string | undefined
  onSelect: (variation: string, option: string) => void
  isAvailable: (variation: string, option: string) => boolean
  showError?: boolean
  /** Rendered at the end of the label row, e.g. a "View Size Chart" link. */
  aside?: React.ReactNode
}

/**
 * One variation (color, size, …) rendered as an ARIA radio group with roving focus:
 * Tab enters the group once, arrow keys move between options and select them.
 * Unavailable options stay focusable (so screen readers announce them) but can't be picked.
 */
export const VariationSelector = memo(function VariationSelector({
  variation,
  value,
  onSelect,
  isAvailable,
  showError = false,
  aside,
}: VariationSelectorProps) {
  const groupRef = useRef<HTMLDivElement>(null)
  const labelId = `variation-${variation.id}-label`
  const errorId = `variation-${variation.id}-error`
  const selected = variation.options.find((option) => option.name === value)
  const focusIndex = Math.max(
    0,
    variation.options.findIndex((option) => option.name === value),
  )

  const choose = (option: VariationOption) => {
    if (isAvailable(variation.name, option.name)) onSelect(variation.name, option.name)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    const delta = keys[event.key]
    if (delta === undefined) return
    event.preventDefault()
    event.stopPropagation() // don't let the gallery's arrow handling react to this
    const total = variation.options.length
    const nextIndex = (index + delta + total) % total
    const buttons = groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
    buttons?.[nextIndex]?.focus()
    const next = variation.options[nextIndex]
    if (next) choose(next)
  }

  const isVisual = variation.kind !== 'button'

  return (
    <div className="flex flex-col gap-4.5">
      <div className="flex items-center justify-between gap-4">
        <p
          id={labelId}
          // Figma: "Color:" is 18px on mobile, "Size:" is 20px on every breakpoint.
          className={cn(
            'leading-[1.2] font-medium text-mute lg:text-xl',
            isVisual ? 'text-lg' : 'text-xl',
          )}
        >
          {variation.label}:{' '}
          <span className="font-semibold text-ink-soft">{selected?.label ?? ''}</span>
        </p>
        {aside}
      </div>

      <div
        ref={groupRef}
        role="radiogroup"
        aria-labelledby={labelId}
        aria-required="true"
        aria-invalid={showError || undefined}
        aria-describedby={showError ? errorId : undefined}
        className={cn(
          'grid grid-cols-4 gap-x-3.5 lg:flex lg:flex-wrap lg:gap-x-3.5',
          isVisual ? 'gap-y-3.5' : 'gap-y-5.5 lg:gap-y-3.5',
        )}
      >
        {variation.options.map((option, index) => {
          const isSelected = option.name === value
          const available = isAvailable(variation.name, option.name)
          const common = {
            type: 'button' as const,
            role: 'radio',
            'aria-checked': isSelected,
            'aria-disabled': !available || undefined,
            tabIndex: index === focusIndex ? 0 : -1,
            onClick: () => choose(option),
            onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => onKeyDown(event, index),
            title: available ? option.label : `${option.label} — unavailable`,
          }

          if (isVisual) {
            return (
              <button
                key={option.id}
                {...common}
                aria-label={option.label}
                className={cn(
                  'relative h-9.75 w-full overflow-hidden rounded-md transition lg:h-10 lg:w-18.75 lg:rounded-lg',
                  isSelected ? 'border border-ink bg-white p-1.25' : 'bg-chip p-0 hover:opacity-90',
                  !available && 'cursor-not-allowed opacity-40',
                )}
              >
                <Swatch option={option} kind={variation.kind} selected={isSelected} />
                {!available && <Strike />}
              </button>
            )
          }

          return (
            <button
              key={option.id}
              {...common}
              className={cn(
                'relative flex h-9.75 w-full items-center justify-center overflow-hidden rounded-md border text-[19.6px] leading-[1.2] font-semibold transition lg:h-10 lg:w-18.75 lg:rounded-lg lg:text-xl',
                isSelected
                  ? 'border-ink-muted bg-chip text-ink'
                  : 'border-line bg-white text-body hover:border-ink-muted',
                !available && 'cursor-not-allowed text-line-strong hover:border-line',
              )}
            >
              {option.label}
              {!available && <Strike />}
            </button>
          )
        })}
      </div>

      {showError && (
        <p id={errorId} role="alert" className="text-sm font-medium text-danger">
          Please select a {variation.label.toLowerCase()}.
        </p>
      )}
    </div>
  )
})

function Swatch({
  option,
  kind,
  selected,
}: {
  option: VariationOption
  kind: Variation['kind']
  selected: boolean
}) {
  const radius = selected ? 'rounded-sm lg:rounded-md' : 'rounded-md lg:rounded-lg'
  if (kind === 'color') {
    return (
      <span
        aria-hidden
        className={cn('block size-full', radius)}
        style={{ background: option.swatch }}
      />
    )
  }
  if (!option.swatch) {
    return (
      <span aria-hidden className="flex size-full items-center justify-center text-sm font-medium">
        {option.label}
      </span>
    )
  }
  return (
    <img
      src={option.swatch}
      alt=""
      loading="lazy"
      decoding="async"
      className={cn('block size-full object-cover', radius)}
    />
  )
}

/** Diagonal line marking an unavailable option. */
function Strike() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),currentColor_calc(50%-0.5px),currentColor_calc(50%+0.5px),transparent_calc(50%+0.5px))] text-line-strong"
    />
  )
}
