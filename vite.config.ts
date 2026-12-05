import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import prerender from './prerender.ts';

// three.js (~600 kB) dimuat lazy hanya untuk efek hero.
export default defineConfig({ plugins: [react(), prerender()], build: { chunkSizeWarningLimit: 700 } });
