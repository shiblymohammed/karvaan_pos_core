import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { ErrorBoundary } from './components/system/ErrorBoundary';
import './index.css';

// Automatically register PWA Service Worker for offline caching and zero-touch auto-updates
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && !(window as any).__TAURI__) {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      // Auto-activate the new release immediately without requiring app reinstallation
      updateSW(true);
    },
    onRegistered(registration) {
      if (registration) {
        // Poll for new releases every 15 minutes in the background
        setInterval(() => {
          registration.update().catch(() => {});
        }, 15 * 60 * 1000);
      }
    },
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary fallbackTitle="Karvaan POS encountered an unexpected error">
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
