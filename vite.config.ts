import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// three.js (~600 kB) dimuat lazy hanya untuk efek hero.
export default defineConfig({ plugins: [react()], build: { chunkSizeWarningLimit: 700 } });
