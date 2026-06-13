import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  base: '/teacho-lms/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'teacho.png', 'logo.png'],
      manifest: {
        name: 'Teacho Ecosystem',
        short_name: 'Teacho',
        description: 'Gamified High School Educational Ecosystem',
        theme_color: '#bdf2f5',
        background_color: '#bdf2f5',
        display: 'standalone',
        icons: [
          {
            src: 'teacho.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'teacho.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
