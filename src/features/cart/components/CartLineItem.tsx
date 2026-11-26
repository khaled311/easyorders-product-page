import { TrashIcon } from '@/shared/ui/icons'
import { memo } from 'react'
import { formatMoney } from '@/shared/lib/format'
import { QuantityStepper } from '@/shared/ui/QuantityStepper'
import type { CartLine } from '../model/types'

interface CartLineItemProps {
  line: CartLine
  onQuantityChange: (key: string, quantity: number) => void
  onRemove: (line: CartLine) => void
}

export const CartLineItem = memo(function CartLineItem({
  line,
  onQuantityChange,
  onRemove,
}: CartLineItemProps) {
  const options = line.options.filter((option) => option.value)
  const compareAtPrice = line.compareAtPrice ?? 0
  // Only a real discount: a "was" price at or below the price paid isn't one.
  const hasDiscount = compareAtPrice > line.unitPrice
  return (
    <li className="flex gap-4 py-5" data-testid="cart-line">
      <div className="isolate aspect-76/100 w-19 shrink-0 overflow-hidden rounded-lg bg-surface">
        {line.image && (
          <img
            src={line.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-contain mix-blend-multiply"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <p className="line-clamp-2 text-base leading-tight font-semibold text-ink">{line.name}</p>
          <button
            type="button"
            onClick={() => onRemove(line)}
            aria-label={`Remove ${line.name} from cart`}
            className="-m-1 shrink-0 p-1 text-mute transition-colors hover:text-danger"
          >
            <TrashIcon className="size-4" aria-hidden />
          </button>
        </div>
        {options.length > 0 && (
          <p className="text-sm text-subtle">
            {options.map((option) => `${option.label}: ${option.value}`).join(' · ')}
          </p>
        )}
        {line.quantity > 1 && (
          <p className="text-sm text-subtle" data-testid="cart-line-unit-price">
            {formatMoney(line.unitPrice)} each
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <QuantityStepper
            size="sm"
            label={`quantity of ${line.name}`}
            value={line.quantity}
            max={line.maxQuantity}
            onChange={(quantity) => onQuantityChange(line.key, quantity)}
          />
          <div className="text-right">
            {hasDiscount && (
              // 14px with a 1px strike: at 12px the font's thick strike hid the top of the 9s.
              <p className="text-sm text-mute line-through decoration-1">
                <span className="sr-only">Was </span>
                {formatMoney(compareAtPrice * line.quantity)}
              </p>
            )}
            <p className="text-base font-semibold text-ink" data-testid="cart-line-total">
              {hasDiscount && <span className="sr-only">Now </span>}
              {formatMoney(line.unitPrice * line.quantity)}
            </p>
          </div>
        </div>
      </div>
    </li>
  )
})
