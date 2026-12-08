import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import prerender from './prerender.ts';

// three.js (~600 kB) dimuat lazy hanya untuk efek hero.
export default defineConfig({
  plugins: [react(), tailwindcss(), prerender()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: { chunkSizeWarningLimit: 700 },
});
