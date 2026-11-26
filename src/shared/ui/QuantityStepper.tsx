import { MinusIcon, PlusIcon } from './icons'
import { useId, useState } from 'react'
import { cn } from '@/shared/lib/cn'

export interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
  label: string
  size?: 'md' | 'sm'
  disabled?: boolean
  className?: string
}

/**
 * Accessible numeric stepper: buttons for touch, typing for keyboard users, and the value is
 * always clamped to [min, max] so the UI can never request an invalid quantity.
 */
export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  label,
  size = 'md',
  disabled = false,
  className,
}: QuantityStepperProps) {
  const inputId = useId()
  // What's typed, while the field is being edited. Lets the shopper clear the field and type a
  // new number; the value is committed (clamped) as they type and settled on blur.
  const [draft, setDraft] = useState<string | null>(null)
  const clamp = (next: number) => Math.min(Math.max(next, min), Math.max(min, max))
  const canDecrement = !disabled && value > min
  const canIncrement = !disabled && value < max

  const buttonClass = cn(
    'flex h-full items-center justify-center text-ink-muted transition-colors hover:text-ink disabled:cursor-not-allowed disabled:text-line-strong',
    size === 'md' ? 'w-11' : 'w-8',
  )

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border border-line bg-white has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink',
        size === 'md' ? 'h-10' : 'h-8 rounded-md',
        disabled && 'opacity-60',
        className,
      )}
    >
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(clamp(value - 1))}
        disabled={!canDecrement}
        aria-label={`Decrease ${label}`}
      >
        <MinusIcon className={size === 'md' ? 'size-4' : 'size-3.5'} aria-hidden />
      </button>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={draft ?? value}
        disabled={disabled}
        onChange={(event) => {
          const raw = event.target.value
          if (raw === '') {
            setDraft('')
            return
          }
          const next = Number.parseInt(raw, 10)
          if (Number.isNaN(next)) return
          const clamped = clamp(next)
          setDraft(String(clamped))
          onChange(clamped)
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') setDraft(null)
        }}
        className={cn(
          'h-full w-10 [appearance:textfield] bg-transparent text-center font-semibold text-ink tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
          size === 'md' ? 'text-lg' : 'w-8 text-sm',
        )}
      />
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(clamp(value + 1))}
        disabled={!canIncrement}
        aria-label={`Increase ${label}`}
      >
        <PlusIcon className={size === 'md' ? 'size-4' : 'size-3.5'} aria-hidden />
      </button>
    </div>
  )
}
