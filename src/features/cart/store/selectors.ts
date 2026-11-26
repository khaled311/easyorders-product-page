import type { CartLine } from '../model/types'

/**
 * Derived values are computed from `lines`, never stored, so they can't drift out of sync.
 * They return primitives, so components re-render only when the number actually changes.
 */
type WithLines = { lines: CartLine[] }

export const selectLines = (state: WithLines) => state.lines

export const selectItemCount = (state: WithLines) =>
  state.lines.reduce((total, line) => total + line.quantity, 0)

export const selectSubtotal = (state: WithLines) =>
  roundMoney(state.lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0))

export const selectSavings = (state: WithLines) =>
  roundMoney(
    state.lines.reduce(
      (total, line) =>
        total +
        (line.compareAtPrice !== null && line.compareAtPrice > line.unitPrice
          ? (line.compareAtPrice - line.unitPrice) * line.quantity
          : 0),
      0,
    ),
  )

export const selectLineQuantity = (key: string) => (state: WithLines) =>
  state.lines.find((line) => line.key === key)?.quantity ?? 0

/** Avoids floating point noise like 0.30000000000000004 in totals. */
function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}
