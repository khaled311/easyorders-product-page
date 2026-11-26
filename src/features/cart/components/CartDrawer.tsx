import { CartIcon, CloseIcon } from '@/shared/ui/icons'
import { useCallback, useEffect, useId, useState } from 'react'
import { track } from '@/shared/lib/analytics'
import { Modal } from '@/shared/ui/Modal'
import { formatMoney } from '@/shared/lib/format'
import { toast } from '@/shared/store/toastStore'
import { useUiStore } from '@/shared/store/uiStore'
import { Button } from '@/shared/ui/Button'
import type { CartLine } from '../model/types'
import { useCartStore } from '../store/cartStore'
import { selectItemCount, selectLines, selectSavings, selectSubtotal } from '../store/selectors'
import { CartLineItem } from './CartLineItem'

/** Slide-out cart. `Modal` (native `<dialog>`) gives Esc to close, scroll lock and an inert background. */
export default function CartDrawer() {
  const isOpen = useUiStore((state) => state.isCartOpen)
  const titleId = useId()
  const closeCart = useUiStore((state) => state.closeCart)
  const lines = useCartStore(selectLines)
  const count = useCartStore(selectItemCount)
  const subtotal = useCartStore(selectSubtotal)
  const savings = useCartStore(selectSavings)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const addItem = useCartStore((state) => state.addItem)

  // Undo lives inside the dialog: while it's open, the rest of the page (and the global
  // toaster) is inert, so a toast action there couldn't be clicked.
  const [lastRemoved, setLastRemoved] = useState<CartLine | null>(null)
  useEffect(() => {
    if (!lastRemoved) return
    const id = setTimeout(() => setLastRemoved(null), 6000)
    return () => clearTimeout(id)
  }, [lastRemoved])
  if (!isOpen && lastRemoved) setLastRemoved(null)

  const onRemove = useCallback(
    (line: CartLine) => {
      removeItem(line.key)
      setLastRemoved(line)
      track({ name: 'remove_from_cart', productId: line.productId, variantId: line.variantId })
    },
    [removeItem],
  )

  const undoRemove = () => {
    if (!lastRemoved) return
    const { key: _key, quantity, ...snapshot } = lastRemoved
    addItem(snapshot, quantity)
    setLastRemoved(null)
  }

  return (
    <Modal
      open={isOpen}
      onClose={closeCart}
      labelledBy={titleId}
      backdropClassName="fixed inset-0 bg-ink/40 transition-opacity duration-300 ease-out group-data-closed/modal:opacity-0"
      className="flex justify-end"
    >
      <div className="flex h-full w-full max-w-110 flex-col bg-white shadow-2xl transition duration-300 ease-out group-data-closed/modal:translate-x-full">
        <header className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 id={titleId} className="text-2xl font-semibold text-ink">
            Your Cart{' '}
            <span className="text-base font-medium text-mute">
              ({count} item{count === 1 ? '' : 's'})
            </span>
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex size-10 items-center justify-center rounded-lg bg-surface text-ink hover:bg-chip"
          >
            <CloseIcon className="size-5" aria-hidden />
          </button>
        </header>

        {lastRemoved && (
          <output className="mx-6 mt-4 flex animate-fade-in items-center justify-between gap-3 rounded-lg bg-surface px-4 py-3 text-sm">
            <span className="min-w-0 truncate text-body">Removed {lastRemoved.name}</span>
            <button
              type="button"
              onClick={undoRemove}
              className="shrink-0 font-semibold text-ink underline decoration-from-font [text-underline-position:from-font]"
            >
              Undo
            </button>
          </output>
        )}

        {lines.length === 0 ? (
          <div
            className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center"
            data-testid="empty-cart"
          >
            <div className="flex size-20 items-center justify-center rounded-full bg-surface">
              <CartIcon className="size-9 text-mute" />
            </div>
            <p className="text-xl font-semibold text-ink">Your cart is empty</p>
            <p className="max-w-xs text-sm text-subtle">
              Looks like you haven’t added anything yet. Pick a color and size to get started.
            </p>
            <Button variant="outline" onClick={closeCart} className="mt-2">
              Continue shopping
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-6">
              {lines.map((line) => (
                <CartLineItem
                  key={line.key}
                  line={line}
                  onQuantityChange={setQuantity}
                  onRemove={onRemove}
                />
              ))}
            </ul>

            <footer className="flex flex-col gap-3 border-t border-line px-6 pt-5 pb-6">
              {savings > 0 && (
                <div className="flex justify-between text-sm font-medium text-success">
                  <span>You save</span>
                  <span>{formatMoney(savings)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-semibold text-ink">
                <span>Subtotal</span>
                <span data-testid="cart-subtotal">{formatMoney(subtotal)}</span>
              </div>
              <p className="text-sm text-subtle">Shipping and taxes are calculated at checkout.</p>
              <Button
                size="lg"
                className="mt-2 w-full"
                onClick={() => {
                  track({ name: 'begin_checkout', value: subtotal, items: count })
                  toast('Checkout is outside the scope of this demo.')
                }}
              >
                Checkout · {formatMoney(subtotal)}
              </Button>
              <Button variant="outline" size="lg" className="w-full" onClick={closeCart}>
                Continue shopping
              </Button>
            </footer>
          </>
        )}
      </div>
    </Modal>
  )
}
