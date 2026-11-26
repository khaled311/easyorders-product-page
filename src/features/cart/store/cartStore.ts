import { create } from 'zustand'
import { createJSONStorage, devtools, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { AddResult, CartLine, LineRefresh, NewCartLine, SyncResult } from '../model/types'

export const CART_STORAGE_KEY = 'eo-cart'
export const CART_STORAGE_VERSION = 1

export function lineKey(productId: string, variantId: string | null): string {
  return `${productId}:${variantId ?? 'base'}`
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

interface CartState {
  lines: CartLine[]
  /** Adds `quantity` units, merging with an existing line for the same variant. */
  addItem: (item: NewCartLine, quantity?: number) => AddResult
  /** Sets an exact quantity (clamped). `0` removes the line. */
  setQuantity: (key: string, quantity: number) => void
  increment: (key: string) => void
  decrement: (key: string) => void
  removeItem: (key: string) => void
  clear: () => void
  /**
   * Brings this product's lines up to date with freshly loaded product data: price, sale,
   * name and limit. `live` returns `null` for a line that can no longer be bought; it is removed.
   */
  syncProductLines: (
    productId: string,
    live: (variantId: string | null) => LineRefresh | null,
  ) => SyncResult
}

type PersistedCart = Pick<CartState, 'lines'>

export const useCartStore = create<CartState>()(
  devtools(
    persist(
      immer((set, get) => ({
        lines: [],

        addItem: (item, quantity = 1) => {
          if (!Number.isInteger(quantity) || quantity < 1) {
            return { status: 'rejected', reason: 'invalid-quantity' }
          }
          if (item.maxQuantity < 1) return { status: 'rejected', reason: 'out-of-stock' }

          const key = lineKey(item.productId, item.variantId)
          const existing = get().lines.find((line) => line.key === key)
          const currentQuantity = existing?.quantity ?? 0
          const max = item.maxQuantity
          if (currentQuantity >= max) return { status: 'rejected', reason: 'max-reached' }

          const nextQuantity = Math.min(currentQuantity + quantity, max)
          const added = nextQuantity - currentQuantity

          set((state) => {
            const line = state.lines.find((entry) => entry.key === key)
            const compareAtPrice = normalizeCompareAt(item.compareAtPrice, item.unitPrice)
            if (line) {
              // Refresh the snapshot (price/stock may have changed since it was added).
              Object.assign(line, item, { key, compareAtPrice, quantity: nextQuantity })
            } else {
              state.lines.push({ ...item, key, compareAtPrice, quantity: nextQuantity })
            }
          })

          const line = get().lines.find((entry) => entry.key === key) as CartLine
          return { status: added < quantity ? 'capped' : 'added', line, added }
        },

        setQuantity: (key, quantity) =>
          set((state) => {
            const index = state.lines.findIndex((line) => line.key === key)
            if (index === -1) return
            const line = state.lines[index] as CartLine
            if (!Number.isFinite(quantity) || quantity <= 0) {
              state.lines.splice(index, 1)
              return
            }
            line.quantity = clamp(Math.floor(quantity), 1, line.maxQuantity)
          }),

        increment: (key) => {
          const line = get().lines.find((entry) => entry.key === key)
          if (line) get().setQuantity(key, line.quantity + 1)
        },

        decrement: (key) => {
          const line = get().lines.find((entry) => entry.key === key)
          // Decrement stops at 1; removing is an explicit action.
          if (line && line.quantity > 1) get().setQuantity(key, line.quantity - 1)
        },

        removeItem: (key) =>
          set((state) => {
            state.lines = state.lines.filter((line) => line.key !== key)
          }),

        clear: () =>
          set((state) => {
            state.lines = []
          }),

        syncProductLines: (productId, live) => {
          const result: SyncResult = { removed: [], repriced: [] }
          const updates = new Map<string, LineRefresh | null>()
          for (const line of get().lines) {
            if (line.productId !== productId) continue
            const next = live(line.variantId)
            if (!next) result.removed.push(line)
            else if (
              next.unitPrice !== line.unitPrice ||
              normalizeCompareAt(next.compareAtPrice, next.unitPrice) !== line.compareAtPrice
            )
              result.repriced.push(line)
            updates.set(line.key, next)
          }
          if (updates.size === 0) return result

          set((state) => {
            state.lines = state.lines.filter((line) => updates.get(line.key) !== null)
            for (const line of state.lines) {
              const next = updates.get(line.key)
              if (!next) continue
              line.name = next.name
              line.slug = next.slug
              line.unitPrice = next.unitPrice
              line.compareAtPrice = normalizeCompareAt(next.compareAtPrice, next.unitPrice)
              line.maxQuantity = next.maxQuantity
              line.quantity = clamp(line.quantity, 1, next.maxQuantity)
            }
          })
          return result
        },
      })),
      {
        name: CART_STORAGE_KEY,
        version: CART_STORAGE_VERSION,
        storage: createJSONStorage(() => localStorage),
        // Persist data only — never functions or transient UI state.
        partialize: (state): PersistedCart => ({ lines: state.lines }),
        migrate: (persisted, version) => migrateCart(persisted, version),
        // Drop corrupted lines instead of crashing the app on a bad localStorage value.
        merge: (persisted, current) => ({
          ...current,
          lines: sanitizeLines((persisted as Partial<PersistedCart> | undefined)?.lines),
        }),
      },
    ),
    { name: 'cart', enabled: import.meta.env.DEV },
  ),
)

function isValidLine(value: unknown): value is CartLine {
  if (!value || typeof value !== 'object') return false
  const line = value as Partial<CartLine>
  return (
    typeof line.key === 'string' &&
    typeof line.productId === 'string' &&
    typeof line.name === 'string' &&
    typeof line.unitPrice === 'number' &&
    typeof line.quantity === 'number' &&
    typeof line.maxQuantity === 'number' &&
    line.quantity >= 1
  )
}

/** A "was" price only counts if it's a real number above the price actually charged. */
function normalizeCompareAt(compareAt: unknown, unitPrice: number): number | null {
  return typeof compareAt === 'number' && compareAt > unitPrice ? compareAt : null
}

export function sanitizeLines(lines: unknown): CartLine[] {
  if (!Array.isArray(lines)) return []
  return lines.filter(isValidLine).map((line) => ({
    ...line,
    options: Array.isArray(line.options) ? line.options : [],
    compareAtPrice: normalizeCompareAt(line.compareAtPrice, line.unitPrice),
    quantity: clamp(Math.floor(line.quantity), 1, Math.max(1, line.maxQuantity)),
  }))
}

/** Upgrades older persisted shapes. v0 stored `items` with `qty` instead of `lines`/`quantity`. */
export function migrateCart(persisted: unknown, version: number): PersistedCart {
  if (version === 0 && persisted && typeof persisted === 'object' && 'items' in persisted) {
    const items = (persisted as { items: unknown }).items
    if (Array.isArray(items)) {
      return {
        lines: sanitizeLines(
          items.map((item: Record<string, unknown>) => ({ ...item, quantity: item.qty })),
        ),
      }
    }
  }
  return { lines: sanitizeLines((persisted as Partial<PersistedCart> | null)?.lines) }
}
