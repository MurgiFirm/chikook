/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { APP_NAME } from './src/brand'
import { recipePages } from './src/build/recipePages'
import { BUILTIN_RECIPES } from './src/data/recipes'

// https://vite.dev/config/
const base = process.env.GITHUB_PAGES === 'true' ? '/chikook/' : '/';

export default defineConfig({
  base,
  test: {
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
  plugins: [
    react(),
    recipePages(BUILTIN_RECIPES),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icons/*.png'],
      manifest: {
        name: `${APP_NAME}: chicken recipes, step by step`,
        short_name: APP_NAME,
        description: 'Bangladeshi chicken recipes, one step at a time, with video and timers.',
        theme_color: '#0c3524',
        background_color: '#0c3524',
        display: 'standalone',
        scope: base,
        start_url: base,
        orientation: 'any',
        icons: [
          { src: 'icons/icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          {
            name: 'Quick timer',
            url: `${base}?timer`,
            icons: [{ src: 'icons/icon-192x192.png', sizes: '192x192', type: 'image/png' }],
          },
        ],
      },
      workbox: {
        importScripts: ['sw-notify.js'], // notification taps
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
      devOptions: {
        enabled: false, // disable SW in dev to prevent stale cache issues
      },
    }),
  ],
})
