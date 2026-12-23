import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Detect if running inside Tauri build
const IS_TAURI = process.env.TAURI_ENV_ARCH !== undefined;

export default defineConfig({
  // Tauri expects a fixed port and no browser auto-open
  clearScreen: false,

  plugins: [
    react(),
    // PWA is only for browser/mobile web — disable for Tauri native builds.
    // The service worker aggressively caches JS/CSS assets inside the WebView2 engine,
    // which causes the Tauri app to serve stale old code even after a fresh rebuild.
    ...(!IS_TAURI ? [VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Karvaan POS – Core Edition',
        short_name: 'Karvaan POS',
        description: 'Zero-latency, real-time cloud and offline-first restaurant POS terminal.',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    })] : []),
  ],
  server: {
    port: 5173,
    host: true,
    allowedHosts: true,
    proxy: {
      '/auth': 'http://localhost:3001',
      '/billing': 'http://localhost:3001',
      '/table': 'http://localhost:3001',
      '/menu': 'http://localhost:3001',
      '/inventory': 'http://localhost:3001',
      '/settings': 'http://localhost:3001',
      '/health': 'http://localhost:3001',
      '/printer': 'http://localhost:3001',
      '/admin': 'http://localhost:3001',
      '/uploads': 'http://localhost:3001',
      '/socket.io': {
        target: 'http://localhost:3001',
        ws: true,
      },
    },
    // Don't auto-open browser when running under Tauri
    open: !IS_TAURI,
    strictPort: true, // Tauri requires a fixed port
    hmr: IS_TAURI
      ? {
          // Use WebSocket for HMR in Tauri (no overlay which crashes the WebView)
          protocol: 'ws',
          host: 'localhost',
          port: 5183,
        }
      : true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
          if (id.includes('leaflet')) return 'vendor-maps';
          if (id.includes('framer-motion')) return 'vendor-motion';
          if (id.includes('socket.io-client') || id.includes('engine.io-client')) return 'vendor-socket';
          if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) return 'vendor-react';
        },
      },
    },
  },
  // Tauri needs access to environment variables from the backend
  envPrefix: ['VITE_', 'TAURI_ENV_'],
});
