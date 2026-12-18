import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  server: {
    host: true,
    port: 12000,
    allowedHosts: ['.all-hands.dev'],
  },
  preview: {
    host: true,
    port: 12000,
    allowedHosts: ['.all-hands.dev'],
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1600,
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['icons/*.png', 'favicon.svg'],
      manifest: {
        name: 'The Treasure Island — مغامرة الكنز',
        short_name: 'Treasure Island',
        description:
          'A bilingual (Arabic/English) educational adventure for kids: letters, numbers, shapes, words and riddles, in three stages and three difficulty levels.',
        lang: 'ar',
        dir: 'rtl',
        start_url: './index.html',
        scope: './',
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#0b3d63',
        theme_color: '#0b3d63',
        categories: ['education', 'games', 'kids'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,json,ico}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
});
