import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// Configuration simplifiée pour utiliser uniquement du CSS natif
export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      devOptions: { enabled: true },
      includeAssets: ['favicon.svg', 'robots.txt'],
      manifest: {
        name: 'ChronoFlow',
        short_name: 'ChronoFlow',
        start_url: '/',
        display: 'standalone',
        background_color: '#0f172a',
        theme_color: '#0ea5e9',
        icons: [
          { src: '/chrono-logo.svg', sizes: '192x192', type: 'image/svg+xml' },
          { src: '/chrono-logo.svg', sizes: '512x512', type: 'image/svg+xml' },
          { src: '/chrono-logo.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,json}'],
        runtimeCaching: [
          {
            // API Firebase Emulator Firestore
            urlPattern: /http:\/\/localhost:8080\/.*|https:\/\/firestore\.googleapis\.com\/.*|https:\/\/firebaseinstallations\.googleapis\.com\/.*|https:\/\/www\.googleapis\.com\/identitytoolkit\/.*|http:\/\/localhost:9099\/.*|http:\/\/localhost:9000\/.*|http:\/\/localhost:9199\/.*|https:\/\/securetoken\.googleapis\.com\/.*|https:\/\/identitytoolkit\.googleapis\.com\/.*|https:\/\/firebasestorage\.googleapis\.com\/.*|https:\/\/www\.googleapis\.com\/.*|https:\/\/content-firebaseapis\.googleapis\.com\/.*/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'images-cache',
              expiration: { maxEntries: 60, maxAgeSeconds: 15 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
