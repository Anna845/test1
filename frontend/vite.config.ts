/**
 * Vite-конфигурация.
 * В dev-режиме проксирует /api/* на backend (порт 8000),
 * чтобы фронт на 5173 мог общаться с бэком без CORS-проблем.
 * В production фронт собирается и раздаётся самим FastAPI с порта 8000.
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});