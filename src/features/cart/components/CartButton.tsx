import { CartIcon } from '@/shared/ui/icons'
import { iconButtonClass } from '@/shared/ui/iconButton'
import { useUiStore } from '@/shared/store/uiStore'
import { useCartStore } from '../store/cartStore'
import { selectItemCount } from '../store/selectors'
import { preloadCartDrawer } from './loadCartDrawer'

export function CartButton() {
  // Subscribes to a number: re-renders only when the count changes.
  const count = useCartStore(selectItemCount)
  const openCart = useUiStore((state) => state.openCart)

  return (
    <button
      type="button"
      onClick={openCart}
      onPointerEnter={preloadCartDrawer}
      onFocus={preloadCartDrawer}
      aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
      aria-haspopup="dialog"
      className={iconButtonClass}
      data-testid="cart-button"
    >
      <CartIcon />
      {count > 0 && (
        <span
          key={count}
          data-testid="cart-count"
          className="absolute -top-1 left-2.5 flex h-3.25 min-w-3.25 animate-fade-in items-center justify-center rounded-full bg-ink px-0.75 text-[8px] leading-none font-medium text-white"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  )
}
