import { toast } from '@/shared/store/toastStore'

/**
 * Feedback for controls the design shows but this task doesn't cover (search, menus, other
 * pages). A click always gets an answer instead of silently doing nothing.
 */
export function notInDemo(what: string): void {
  toast(`${what} isn’t part of this product page demo.`, { tone: 'info' })
}
