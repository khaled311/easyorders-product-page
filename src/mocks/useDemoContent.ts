import { useQuery } from '@tanstack/react-query'
import { env } from '@/config/env'

/**
 * Loads the mock sections behind `VITE_DEMO_SECTIONS`. Going through React Query (instead of a
 * static import) keeps the data and its photos out of the main bundle when the flag is off,
 * and makes it behave like the API it stands in for: cached, shared and loaded in parallel
 * with the product.
 */
export function useDemoContent() {
  const { data } = useQuery({
    queryKey: ['demo-content'],
    queryFn: async () => (await import('./demoContent')).demoContent,
    enabled: env.demoSections,
    staleTime: Infinity,
  })
  return env.demoSections ? data : undefined
}
