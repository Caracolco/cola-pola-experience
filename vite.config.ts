import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativa: funciona en GitHub Pages (/<repo>/), en un servidor local o abriendo dist/ desde cualquier ruta.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 2048,
    chunkSizeWarningLimit: 600,
  },
  server: { host: true },
  preview: { host: true },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
} as never);
