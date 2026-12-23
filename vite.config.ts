import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { duyetAudio } from './tools/duyet-plugin.mjs';

// blob: chỉ để xem lại video ghi trong máy (screens/Recordings.tsx).
// CSP only in the production build: the dev server needs inline scripts for HMR.
const csp = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:";

export default defineConfig({
  plugins: [
    react(),
    duyetAudio(), // chỉ khi `pnpm dev`: API cho trang duyệt ghi âm (#duyet)
    VitePWA({
      registerType: 'autoUpdate',
      // Ghi âm chưa duyệt không được cài vào máy bé: chỉ precache mp3 khi đã duyệt (audio.ts kiểm tra khi phát).
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}'], runtimeCaching: [{ urlPattern: /\/audio\/.*\.mp3$/, handler: 'CacheFirst' }] },
      manifest: {
        name: 'Bé tập tô chữ',
        short_name: 'Tô chữ',
        lang: 'vi',
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#a9e1ff',
        theme_color: '#a9e1ff',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' }],
      },
    }),
    {
      name: 'csp',
      apply: 'build',
      transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
    },
  ],
});
