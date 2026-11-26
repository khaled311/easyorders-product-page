import { useCallback, useMemo, useState } from 'react'
import { resolveDisplayPrice } from '../model/pricing'
import type { Product, Selection } from '../model/types'
import {
  findVariant,
  initialSelection,
  isOptionAvailable,
  isSelectionComplete,
  maxQuantityFor,
  missingVariations,
  selectOption,
} from '../model/variants'

/**
 * Page-local variant state. Deliberately not in a global store: it belongs to one product
 * page and should reset when the product changes (the caller keys the page by product id).
 */
export function useVariantSelection(product: Product) {
  const [selection, setSelection] = useState<Selection>(() => initialSelection(product))

  const select = useCallback(
    (variation: string, option: string) =>
      setSelection((current) => selectOption(product, current, variation, option)),
    [product],
  )

  const isAvailable = useCallback(
    (variation: string, option: string) => isOptionAvailable(product, selection, variation, option),
    [product, selection],
  )

  return useMemo(() => {
    const variant = findVariant(product, selection)
    const complete = isSelectionComplete(product, selection)
    return {
      selection,
      select,
      isAvailable,
      variant,
      isComplete: complete,
      missing: missingVariations(product, selection),
      price: resolveDisplayPrice(product, selection, variant),
      maxQuantity: maxQuantityFor(product, variant),
      /** A complete selection that points at no variant (shouldn't happen with valid data). */
      isUnavailable: complete && product.variants.length > 0 && variant === null,
    }
  }, [product, selection, select, isAvailable])
}

export type VariantSelectionState = ReturnType<typeof useVariantSelection>
