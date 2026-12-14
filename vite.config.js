import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [vue(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['pwa-icon.svg'],
    manifest: {
      name: 'Tạo mã QR miễn phí',
      short_name: 'QR Maker',
      description: 'Tạo và tùy chỉnh mã QR miễn phí.',
      theme_color: '#18284b',
      background_color: '#f1f5f8',
      display: 'standalone',
      start_url: '/',
      icons: [{ src: '/pwa-icon.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any' }]
    }
  })]
})
