import { env } from '@/config/env'

/** `/products/:slug` renders that product; any other path falls back to the default one. */
export function getProductSlug(pathname: string): string {
  const match = /^\/products\/([^/]+)\/?$/.exec(pathname)
  return match?.[1] ? decodeURIComponent(match[1]) : env.defaultProductSlug
}
