import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import { AppProviders } from './app/AppProviders'
import { startCartCrossTabSync } from './features/cart/store/crossTabSync'
import './index.css'

startCartCrossTabSync()

const root = document.getElementById('root')
if (!root) throw new Error('Root element #root not found')

// PWA: offline support after the first visit (public/sw.js). Production only, so the dev server
// never serves stale code from a cache.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js')
    // The first visit loads before the worker takes over. Once it does, hand it what was
    // already loaded (from then on every request goes through it), so the next visit works offline.
    const sendLoadedUrls = () => {
      const urls = performance.getEntriesByType('resource').map((entry) => entry.name)
      navigator.serviceWorker.controller?.postMessage({ type: 'cache-urls', urls })
    }
    if (navigator.serviceWorker.controller) sendLoadedUrls()
    else
      navigator.serviceWorker.addEventListener('controllerchange', sendLoadedUrls, { once: true })
  })
}

createRoot(root).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>,
)
