import { expect, test } from '@playwright/test'
import fs from 'node:fs'

/** PWA: installable (manifest) and usable offline after one visit (service worker). */
const fixture = fs.readFileSync(
  new URL('../src/test/fixtures/product.json', import.meta.url),
  'utf8',
)
const product = JSON.parse(fixture) as { name: string }

test.use({ serviceWorkers: 'allow' })

test('has a manifest with installable icons', async ({ request }) => {
  const response = await request.get('/manifest.webmanifest')
  expect(response.ok()).toBe(true)
  const manifest = (await response.json()) as {
    display: string
    start_url: string
    icons: { sizes: string; purpose: string }[]
  }
  expect(manifest.display).toBe('standalone')
  expect(manifest.start_url).toBe('/')
  expect(manifest.icons.map((icon) => `${icon.sizes} ${icon.purpose}`)).toEqual(
    expect.arrayContaining(['192x192 any', '512x512 any', '512x512 maskable']),
  )
})

test('loads offline after the first visit', async ({ page, context }) => {
  // The API is mocked at the context level, so it answers offline too: this test checks that
  // the page itself (HTML, JS, CSS) comes from the service worker's cache.
  await context.route('**/api/v1/products/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: fixture }),
  )
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible()

  // Wait until the worker controls the page and has cached the app's files.
  // (A string: the e2e tsconfig has no DOM types.)
  await expect
    .poll(
      () =>
        page.evaluate(`(async () => {
          if (!navigator.serviceWorker.controller) return false
          const names = await caches.keys()
          const lists = await Promise.all(names.map(async (name) => (await caches.open(name)).keys()))
          const urls = lists.flat().map((request) => request.url)
          return urls.some((url) => url.includes('/assets/index-'))
        })()`),
      { timeout: 15_000 },
    )
    .toBe(true)

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Add To Cart' })).toBeEnabled()
})
