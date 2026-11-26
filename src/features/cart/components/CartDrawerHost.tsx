import { lazy, Suspense, useState } from 'react'
import { useUiStore } from '@/shared/store/uiStore'

import { loadCartDrawer } from './loadCartDrawer'

const CartDrawer = lazy(loadCartDrawer)

/**
 * The drawer (and Headless UI's dialog code) is split out of the main bundle and only loaded
 * the first time it's needed. After that it stays mounted so close animations can run.
 */
export function CartDrawerHost() {
  const isOpen = useUiStore((state) => state.isCartOpen)
  const [hasOpened, setHasOpened] = useState(isOpen)

  // Derived during render (no effect): once opened, stay mounted.
  if (isOpen && !hasOpened) setHasOpened(true)

  if (!hasOpened && !isOpen) return null
  return (
    <Suspense fallback={null}>
      <CartDrawer />
    </Suspense>
  )
}
