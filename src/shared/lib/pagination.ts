export type PageItem = number | 'gap'

/**
 * Page buttons to show: always the first and last page, the current page and its
 * neighbours, with a single "…" for each skipped run. Page 1 of 19 → 1 2 … 19.
 */
export function pageItems(current: number, pageCount: number): PageItem[] {
  if (pageCount <= 1) return pageCount === 1 ? [1] : []
  const pages = new Set([1, pageCount, current - 1, current, current + 1])
  const sorted = [...pages].filter((page) => page >= 1 && page <= pageCount).sort((a, b) => a - b)
  const items: PageItem[] = []
  for (const page of sorted) {
    const previous = items.at(-1)
    if (typeof previous === 'number' && page - previous === 2) items.push(previous + 1)
    else if (typeof previous === 'number' && page - previous > 2) items.push('gap')
    items.push(page)
  }
  return items
}
