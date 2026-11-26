import { CheckIcon } from '@/shared/ui/icons'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/shared/ui/Button'
import { QuantityStepper } from '@/shared/ui/QuantityStepper'

/** `already-in-cart`: nothing added because the line is already at its limit. */
export type AddOutcome = 'added' | 'invalid' | 'already-in-cart' | 'failed'

interface AddToCartFormProps {
  maxQuantity: number
  isPurchasable: boolean
  showQuantity: boolean
  /** Validates the selection and adds to the cart. */
  onAdd: (quantity: number) => AddOutcome
  onCheckout: (quantity: number) => void
}

const CONFIRMATION_MS = 1600

export function AddToCartForm({
  maxQuantity,
  isPurchasable,
  showQuantity,
  onAdd,
  onCheckout,
}: AddToCartFormProps) {
  const [quantity, setQuantity] = useState(1)
  const [justAdded, setJustAdded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  // Keep the chosen quantity inside the limit of the currently selected variant.
  const effectiveQuantity = Math.min(quantity, Math.max(1, maxQuantity))

  const submit = () => {
    if (onAdd(effectiveQuantity) !== 'added') return
    setQuantity(1)
    setJustAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setJustAdded(false), CONFIRMATION_MS)
  }

  return (
    <form
      className="flex flex-col gap-10 lg:gap-14"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      {showQuantity && (
        <div className="flex flex-col gap-4.5">
          <p className="text-lg leading-[1.2] font-medium text-mute lg:text-xl">Quantity:</p>
          <QuantityStepper
            label="quantity"
            value={effectiveQuantity}
            max={Math.max(1, maxQuantity)}
            onChange={setQuantity}
            disabled={!isPurchasable}
            className="self-start"
          />
        </div>
      )}

      <div className="flex flex-col items-start gap-4.5 lg:flex-row lg:gap-6">
        <Button
          type="submit"
          size="lg"
          disabled={!isPurchasable}
          className="w-74 max-w-full"
          aria-describedby="add-to-cart-status"
        >
          {justAdded ? (
            <>
              <CheckIcon className="size-5" aria-hidden /> Added
            </>
          ) : isPurchasable ? (
            'Add To Cart'
          ) : (
            'Out of Stock'
          )}
        </Button>
        <Button
          variant="outline"
          size="lg"
          disabled={!isPurchasable}
          className="px-8.75 lg:w-50 lg:px-7.5"
          onClick={() => onCheckout(effectiveQuantity)}
        >
          {/* The design's label. The API's `buy_now_text` ("Go To Checkout") isn't used: this
              button opens the cart, it doesn't go to a checkout. */}
          Checkout Now
        </Button>
      </div>
      <span id="add-to-cart-status" className="sr-only" aria-live="polite">
        {justAdded ? 'Added to cart' : ''}
      </span>
    </form>
  )
}
