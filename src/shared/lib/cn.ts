import { twMerge, type ClassNameValue } from 'tailwind-merge'

/**
 * Compose class names and let later Tailwind utilities win over earlier ones.
 * `twMerge` already skips falsy values (`cond && 'class'`) and flattens arrays, so no `clsx`.
 */
export function cn(...inputs: ClassNameValue[]): string {
  return twMerge(...inputs)
}
