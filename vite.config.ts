/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const API_ORIGIN = 'https://api.easy-orders.net'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // The app always calls a same-origin `/api` path. In development Vite proxies it,
    // in production the host does the same (see vercel.json), so CORS never matters.
    proxy: {
      '/api': { target: API_ORIGIN, changeOrigin: true, secure: true },
    },
  },
  preview: {
    proxy: {
      '/api': { target: API_ORIGIN, changeOrigin: true, secure: true },
    },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        // Long-lived vendor chunks: app deploys don't bust the framework cache.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react'
          if (id.includes('@tanstack/query') || id.includes('@tanstack/react-query')) return 'query'
          return undefined
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/main.tsx', 'src/**/*.test.{ts,tsx}'],
    },
    // Tests run against the API data alone; App.demo.test.tsx covers the mock data.
    env: { VITE_DEMO_SECTIONS: 'false' },
  },
})
